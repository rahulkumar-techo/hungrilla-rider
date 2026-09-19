import { create } from "zustand";
import { driverApi } from "@/api/driver.api";
import { queryClient } from "@/api/query-client";
import { broadcastsKeys } from "@/hooks/rider/useRiderBroadcast";

// Auto-expire declined state after 60 seconds (allows re-broadcast if admin re-sends)
export const DECLINE_TTL_MS = 60 * 1000;

interface BroadcastState {
  declinedOrderIds: Record<string, number>; // orderId -> timestamp
  declineBroadcast: (orderId: string, reason?: string) => Promise<void>;
  isDeclined: (orderId: string) => boolean;
  undecline: (orderId: string) => void;
  clearDeclined: () => void;
}

export const useBroadcastStore = create<BroadcastState>((set, get) => ({
  declinedOrderIds: {},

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
    } catch {}

    // 3. Inform Backend API
    try {
      await driverApi.rejectBroadcast(orderId, { reason });
    } catch (e) {
      console.warn("[BroadcastStore] Failed to reject broadcast on backend:", e);
    }

    // 4. Invalidate query to ensure fresh state
    try {
      queryClient.invalidateQueries({ queryKey: broadcastsKeys.all });
    } catch {}
  },

  isDeclined: (orderId: string) => {
    if (!orderId) return false;
    const timestamp = get().declinedOrderIds[orderId];
    if (!timestamp) return false;

    // Check if TTL (60 seconds) has elapsed
    const isExpired = Date.now() - timestamp > DECLINE_TTL_MS;
    if (isExpired) {
      // Remove expired order from memory
      set((state) => {
        const next = { ...state.declinedOrderIds };
        delete next[orderId];
        return { declinedOrderIds: next };
      });
      return false;
    }
    return true;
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
