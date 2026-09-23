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

let bannerTimeout: ReturnType<typeof setTimeout> | null = null;
let highlightTimeout: ReturnType<typeof setTimeout> | null = null;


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
    // Clear any previous pending highlight timeout
    if (highlightTimeout) {
      clearTimeout(highlightTimeout);
      highlightTimeout = null;
    }

    set({ highlightOrderId: orderId });

    if (orderId) {
      // Auto-clear highlight after 8 seconds
      highlightTimeout = setTimeout(() => {
        set({ highlightOrderId: null });
        highlightTimeout = null;
      }, 8000);
    }
  },

  showInAppBanner: (banner, durationMs = 6000) => {
    // Clear any previous pending banner timeout
    if (bannerTimeout) {
      clearTimeout(bannerTimeout);
      bannerTimeout = null;
    }

    const id = `banner-${Date.now()}`;
    const expiresAt = Date.now() + durationMs;

    set({
      inAppBanner: {
        ...banner,
        id,
        expiresAt,
      },
    });

    bannerTimeout = setTimeout(() => {
      set({ inAppBanner: null });
      bannerTimeout = null;
    }, durationMs);
  },

  dismissInAppBanner: () => {
    // Cancel the timer immediately on manual dismiss
    if (bannerTimeout) {
      clearTimeout(bannerTimeout);
      bannerTimeout = null;
    }
    set({ inAppBanner: null });
  },
}));
