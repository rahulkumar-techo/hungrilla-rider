import { useEffect, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useSocket } from "@/hooks/useSocket";
import { useUserStore } from "@/store/user.store";
import { useBroadcastStore } from "@/store/broadcast.store";
import { driverApi } from "../api/driver.api";
import soundService from "@/services/sound.service";
import {
  onRiderBroadcast,
  onRiderAssigned,
  onRiderExpired,
  onOrderUpdated,
  onNotificationNew,
  emitDeliveryLocation,
  RiderBroadcastPayload,
  RiderAssignedPayload,
  RiderExpiredPayload,
  OrderUpdatedEnvelope,
  NotificationNewPayload,
} from "@/utils/socketEvents";

import { deduplicationService } from "@/services/push-notification/deduplication";

interface UseRiderSocketOptions {
  activeOrderId?: string;
  onOfferReceived?: (offer: RiderBroadcastPayload) => void;
  onOfferWon?: (orderId: string) => void;
  onOfferLost?: (orderId: string) => void;
}

/**
 * Custom hook for Rider Real-Time Operations via Socket.IO.
 *
 * Implements SOCKET.md specification:
 * - Listens to `rider:broadcast` (live 30s nearby offers)
 * - Listens to `rider:assigned` (drops offer if someone else won, confirms if current rider won)
 * - Listens to `rider:expired` (cleans up expired offer card)
 * - Listens to `order:updated` (active trip state sync)
 * - Listens to `notification:new` (inbox badge sync)
 * - Emits `delivery:location` (periodic GPS ping for active order)
 */
export function useRiderSocket(options: UseRiderSocketOptions = {}) {
  const { onOfferReceived, onOfferWon, onOfferLost } = options;
  const socket = useSocket();
  const isConnected = !!socket?.connected;
  const user = useUserStore((state) => state.user);
  const queryClient = useQueryClient();

  // Active broadcast offers from shared Zustand store
  const broadcastOffers = useBroadcastStore((state) => state.broadcastOffers);
  const [isAccepting, setIsAccepting] = useState<string | null>(null);
  const isOnline = user?.isOnline ?? false;
  const activeOffers = isOnline ? broadcastOffers : [];

  // Recover missed events and synchronize state upon socket reconnection
  useEffect(() => {
    if (isConnected && isOnline) {
      queryClient.invalidateQueries({ queryKey: ["broadcasts"] });
      queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
      queryClient.invalidateQueries({ queryKey: ["earnings"] });
    }
  }, [isConnected, isOnline, queryClient]);

  // ---------------------------------------------------------------------------
  // 1. Handle `rider:broadcast` (New Order Offer)
  // ---------------------------------------------------------------------------
  const handleBroadcast = useCallback(
    (payload: RiderBroadcastPayload) => {
      const currentOnline = useUserStore.getState().user?.isOnline;
      if (!currentOnline) return;

      const orderId = payload.order?.id || (payload as any)?.id;
      if (!orderId) return;

      // Deduplicate socket broadcast against previous socket or push events
      const dedupeKey = deduplicationService.generateKey("broadcast", orderId, "order_broadcast");
      if (deduplicationService.isDuplicate(dedupeKey)) {
        return;
      }

      // Invalidate broadcasts query cache
      queryClient.invalidateQueries({ queryKey: ["broadcasts"] });

      // Add to shared store (auto-clears any previous declined state)
      useBroadcastStore.getState().addBroadcastOffer(payload);

      onOfferReceived?.(payload);
    },
    [onOfferReceived, queryClient]
  );

  // ---------------------------------------------------------------------------
  // 2. Handle `rider:assigned` (Offer Won by a Rider)
  // ---------------------------------------------------------------------------
  const handleAssigned = useCallback(
    (payload: RiderAssignedPayload) => {
      const { orderId, partnerId } = payload;

      // Always remove from available offers list & invalidate broadcast query
      useBroadcastStore.getState().removeBroadcastOffer(orderId);
      queryClient.invalidateQueries({ queryKey: ["broadcasts"] });

      if (user?.id && partnerId === user.id) {
        // Current rider accepted the offer
        queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
        queryClient.invalidateQueries({ queryKey: ["earnings"] });
        onOfferWon?.(orderId);
      } else {
        // Another rider won the offer
        onOfferLost?.(orderId);
      }
    },
    [user, queryClient, onOfferWon, onOfferLost]
  );

  // ---------------------------------------------------------------------------
  // 3. Handle `rider:expired` (30s Timeout Without Acceptance)
  // ---------------------------------------------------------------------------
  const handleExpired = useCallback((payload: RiderExpiredPayload) => {
    useBroadcastStore.getState().removeBroadcastOffer(payload.orderId);
    queryClient.invalidateQueries({ queryKey: ["broadcasts"] });
  }, [queryClient]);

  // ---------------------------------------------------------------------------
  // 4. Handle `order:updated` (Active Order Updates)
  // ---------------------------------------------------------------------------
  const handleOrderUpdated = useCallback(
    (envelope: OrderUpdatedEnvelope) => {
      const order = envelope.order;
      if (!order) return;

      // Synchronously update query cache for active order details
      queryClient.setQueryData(["activeOrderDetails", order.id], (old: any) => ({
        ...(old || {}),
        order: {
          ...(old?.order || {}),
          ...order,
        },
      }));
    },
    [queryClient]
  );

  // ---------------------------------------------------------------------------
  // 5. Handle `notification:new` (In-App Notifications)
  // ---------------------------------------------------------------------------

  const handleNotification = useCallback(
    (payload: NotificationNewPayload) => {
      // 1. Extract a unique identifier from the notification payload
      const notificationId = (payload as any)?.id || (payload as any)?.notificationId || Date.now().toString();
      
      // 2. Generate a deduplication key
      const dedupeKey = deduplicationService.generateKey("notification", notificationId, "sound_alert");

      // 3. Only play the sound if this exact notification hasn't triggered an alert recently
      if (!deduplicationService.isDuplicate(dedupeKey)) {
        soundService.playNotification();
      }

      // Always invalidate queries to ensure the UI badge updates
      queryClient.invalidateQueries({ queryKey: ["riderNotifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    [queryClient]
  );

  // ---------------------------------------------------------------------------
  // 6. Socket Subscriptions Registration
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!socket) return;

    const unsubBroadcast = onRiderBroadcast(socket, handleBroadcast);
    const unsubAssigned = onRiderAssigned(socket, handleAssigned);
    const unsubExpired = onRiderExpired(socket, handleExpired);
    const unsubOrder = onOrderUpdated(socket, handleOrderUpdated);
    const unsubNotif = onNotificationNew(socket, handleNotification);

    return () => {
      unsubBroadcast();
      unsubAssigned();
      unsubExpired();
      unsubOrder();
      unsubNotif();
    };
  }, [
    socket,
    handleBroadcast,
    handleAssigned,
    handleExpired,
    handleOrderUpdated,
    handleNotification,
  ]);

  // ---------------------------------------------------------------------------
  // 7. Accept & Decline Broadcast Actions
  // ---------------------------------------------------------------------------
  const acceptOffer = useCallback(
    async (orderId: string) => {
      try {
        setIsAccepting(orderId);
        const res = await driverApi.acceptBroadcast(orderId);

        // Remove from available offers list
        useBroadcastStore.getState().removeBroadcastOffer(orderId);

        // Refresh queries
        queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
        queryClient.invalidateQueries({ queryKey: ["earnings"] });

        // Navigate to active order details
        router.push({
          pathname: "/(tabs)/active" as any,
          params: {
            orderId,
            orderData: res?.order ? JSON.stringify(res.order) : undefined,
          },
        });

        return { success: true };
      } catch (err: any) {
        console.error("[useRiderSocket] Failed to accept broadcast:", err);
        return {
          success: false,
          error: err?.response?.data?.message || err?.message || "Failed to accept order",
        };
      } finally {
        setIsAccepting(null);
      }
    },
    [queryClient]
  );

  const declineOffer = useCallback((orderId: string) => {
    useBroadcastStore.getState().declineBroadcast(orderId);
    useBroadcastStore.getState().removeBroadcastOffer(orderId);
  }, []);

  // ---------------------------------------------------------------------------
  // 8. Location Emission Helper (delivery:location)
  // ---------------------------------------------------------------------------
  const emitLocation = useCallback(
    (orderId: string, lat: number, lng: number) => {
      if (!socket || !isConnected) return;

      emitDeliveryLocation(socket, {
        orderId,
        location: {
          lat,
          lng,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [socket, isConnected]
  );

  return {
    socket,
    isConnected,
    broadcastOffers: activeOffers,
    isAccepting,
    acceptOffer,
    declineOffer,
    emitLocation,
  };
}
