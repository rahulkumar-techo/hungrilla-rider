import { create } from "zustand";
import { driverApi } from "@/api/driver.api";
import { queryClient } from "@/api/query-client";
import { broadcastsKeys } from "@/hooks/rider/useRiderBroadcast";

import { RiderBroadcastPayload } from "@/utils/socketEvents";

// Auto-expire declined state after 60 seconds (allows re-broadcast if admin re-sends)
export const DECLINE_TTL_MS = 60 * 1000;

// ADD THIS: Map to track active timers
const broadcastTimers = new Map<string, ReturnType<typeof setTimeout>>();

export interface BroadcastState {
  declinedOrderIds: Record<string, number>; // orderId -> timestamp
  broadcastOffers: RiderBroadcastPayload[]; // Live broadcast offers list
  currentModalBroadcast: RiderBroadcastPayload | null; // For global popup card modal

  addBroadcastOffer: (offer: RiderBroadcastPayload) => void;
  removeBroadcastOffer: (orderId: string) => void;
  clearBroadcastOffers: () => void;
  setModalBroadcast: (broadcast: RiderBroadcastPayload | null) => void;
  declineBroadcast: (orderId: string, reason?: string) => Promise<void>;
  isDeclined: (orderId: string) => boolean;
  undecline: (orderId: string) => void;
  clearDeclined: () => void;
}

export const useBroadcastStore = create<BroadcastState>((set, get) => ({
  declinedOrderIds: {},
  broadcastOffers: [],
  currentModalBroadcast: null,



  addBroadcastOffer: (offer: RiderBroadcastPayload) => {
    const orderId = offer?.order?.id || (offer as any)?.id || (offer as any)?.orderId;
    if (!orderId) return;

    const expTime =
      offer.expiresAt ||
      (offer.order?.broadcastExpiresAt ? new Date(offer.order.broadcastExpiresAt).getTime() : 0);

    // Reject offer if already expired
    if (expTime > 0 && expTime <= Date.now()) {
      return;
    }

    // Clear any previous declined state on receiving a fresh offer
    get().undecline(orderId);

    set((state) => {
      const now = Date.now();
      const nonExpired = state.broadcastOffers.filter((o) => {
        const t = o.expiresAt || (o.order?.broadcastExpiresAt ? new Date(o.order.broadcastExpiresAt).getTime() : 0);
        return t === 0 || t > now;
      });

      const existsIndex = nonExpired.findIndex(
        (o) => (o?.order?.id || (o as any)?.id || (o as any)?.orderId) === orderId
      );
      let updatedOffers: RiderBroadcastPayload[];
      if (existsIndex >= 0) {
        updatedOffers = [...nonExpired];
        updatedOffers[existsIndex] = offer;
      } else {
        updatedOffers = [offer, ...nonExpired];
      }

      return {
        broadcastOffers: updatedOffers,
        currentModalBroadcast: offer,
      };
    });

    // Schedule auto-removal when expiresAt is reached
    if (expTime > Date.now()) {
      const msLeft = expTime - Date.now();

      // Clear any existing timer for this order before creating a new one
      const existingTimer = broadcastTimers.get(orderId);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      // Create new timer and store it in the Map
      const timer = setTimeout(() => {
        get().removeBroadcastOffer(orderId);
        broadcastTimers.delete(orderId); // Clean up map when it fires naturally
      }, msLeft + 200);

      broadcastTimers.set(orderId, timer);
    }
  },

  removeBroadcastOffer: (orderId: string) => {
    if (!orderId) return;
    //  Cancel the timer if the offer is removed early
    const timer = broadcastTimers.get(orderId);
    if (timer) {
      clearTimeout(timer);
      broadcastTimers.delete(orderId);
    }
    set((state) => ({
      broadcastOffers: state.broadcastOffers.filter(
        (o) => (o?.order?.id || (o as any)?.id || (o as any)?.orderId) !== orderId
      ),
      declinedOrderIds: {
        ...state.declinedOrderIds,
        [orderId]: Date.now(),
      },
      currentModalBroadcast:
        (state.currentModalBroadcast?.order?.id || (state.currentModalBroadcast as any)?.id) === orderId
          ? null
          : state.currentModalBroadcast,
    }));

    // Optimistically purge expired offer from React Query cache
    try {
      queryClient.setQueriesData({ queryKey: broadcastsKeys.all }, (old: any) => {
        if (!old) return old;
        if (Array.isArray(old.broadcasts)) {
          return {
            ...old,
            broadcasts: old.broadcasts.filter(
              (b: any) => (b.order?.id || b.id || b.orderId) !== orderId
            ),
          };
        }
        if (Array.isArray(old)) {
          return old.filter((b: any) => (b.order?.id || b.id || b.orderId) !== orderId);
        }
        return old;
      });
    } catch { }
  },

  clearBroadcastOffers: () => {
    //  Cancel all pending timers
    broadcastTimers.forEach((timer) => clearTimeout(timer));
    broadcastTimers.clear();
    set({ broadcastOffers: [], currentModalBroadcast: null });
  },

  setModalBroadcast: (broadcast: RiderBroadcastPayload | null) => {
    set({ currentModalBroadcast: broadcast });
  },

  declineBroadcast: async (orderId: string, reason = "distance_too_far") => {
    if (!orderId) return;

    // 1. Immediately record in declined set with timestamp
    set((state) => ({
      declinedOrderIds: {
        ...state.declinedOrderIds,
        [orderId]: Date.now(),
      },
    }));

    // 2. Optimistically purge from React Query cache
    try {
      queryClient.setQueriesData({ queryKey: broadcastsKeys.all }, (old: any) => {
        if (!old) return old;
        if (Array.isArray(old.broadcasts)) {
          return {
            ...old,
            broadcasts: old.broadcasts.filter(
              (b: any) => (b.order?.id || b.id || b.orderId) !== orderId
            ),
          };
        }
        if (Array.isArray(old)) {
          return old.filter((b: any) => (b.order?.id || b.id || b.orderId) !== orderId);
        }
        return old;
      });
    } catch { }

    // 3. Inform Backend API
    try {
      await driverApi.rejectBroadcast(orderId, { reason });
    } catch (e) {
      console.warn("[BroadcastStore] Failed to reject broadcast on backend:", e);
    }

    // 4. Invalidate query to ensure fresh state
    try {
      queryClient.invalidateQueries({ queryKey: broadcastsKeys.all });
    } catch { }
  },

  isDeclined: (orderId: string) => {
    if (!orderId) return false;
    const timestamp = get().declinedOrderIds[orderId];
    if (!timestamp) return false;
    return Date.now() - timestamp <= DECLINE_TTL_MS;
  },

  undecline: (orderId: string) => {
    if (!orderId) return;
    set((state) => {
      if (!state.declinedOrderIds[orderId]) return state;
      const next = { ...state.declinedOrderIds };
      delete next[orderId];
      return { declinedOrderIds: next };
    });
  },

  clearDeclined: () => {
    set({ declinedOrderIds: {} });
  },
}));
