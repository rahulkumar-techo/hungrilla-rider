import { create } from "zustand";
import { InAppNotificationBanner, PendingNotification, StandardNotificationData } from "./types";

interface NotificationStoreState {
  pendingNotification: PendingNotification | null;
  highlightOrderId: string | null;
  inAppBanner: InAppNotificationBanner | null;

  setPendingNotification: (data: StandardNotificationData, title?: string | null, body?: string | null) => void;
  clearPendingNotification: () => void;
  setHighlightOrderId: (orderId: string | null) => void;
  showInAppBanner: (banner: Omit<InAppNotificationBanner, "id" | "expiresAt">, durationMs?: number) => void;
  dismissInAppBanner: () => void;
}

export const useNotificationStore = create<NotificationStoreState>((set, get) => ({
  pendingNotification: null,
  highlightOrderId: null,
  inAppBanner: null,

  setPendingNotification: (data, title, body) => {
    const pending: PendingNotification = {
      id: data.orderId || data.broadcastId || `pending-${Date.now()}`,
      data,
      title: title ?? null,
      body: body ?? null,
      receivedAt: Date.now(),
    };
    set({ pendingNotification: pending });
  },

  clearPendingNotification: () => {
    set({ pendingNotification: null });
  },

  setHighlightOrderId: (orderId) => {
    set({ highlightOrderId: orderId });
    if (orderId) {
      // Auto-clear highlight after 8 seconds
      setTimeout(() => {
        if (get().highlightOrderId === orderId) {
          set({ highlightOrderId: null });
        }
      }, 8000);
    }
  },

  showInAppBanner: (banner, durationMs = 6000) => {
    const id = `banner-${Date.now()}`;
    const expiresAt = Date.now() + durationMs;

    set({
      inAppBanner: {
        ...banner,
        id,
        expiresAt,
      },
    });

    setTimeout(() => {
      if (get().inAppBanner?.id === id) {
        set({ inAppBanner: null });
      }
    }, durationMs);
  },

  dismissInAppBanner: () => {
    set({ inAppBanner: null });
  },
}));
