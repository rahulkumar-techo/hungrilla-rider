import React, { useCallback, useMemo } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import { useUserStore } from "@/store/user.store";
import RiderHeader from "../components/RiderHeader";
import BroadcastOrderCard from "../components/BroadcastOrderCard";
import LiveBlink from "../components/LiveBlink";
import { useRiderSocket } from "../hooks/useRiderSocket";
import { useBroadcastOffersQuery } from "@/hooks/rider/useRiderBroadcast";
import { useBroadcastStore } from "@/store/broadcast.store";
import { useNotificationStore } from "@/services/push-notification/store";
import { RiderBroadcastPayload } from "@/utils/socketEvents";

const TAB_BAR_HEIGHT = 64;

/**
 * RiderAvailableScreen
 *
 * Real-time Available Offers Screen for Delivery Partners.
 * - Subscribes to live `rider:broadcast` events via Socket.IO
 * - Supports one-tap Accept (`POST /orders/:id/accept-broadcast`)
 * - Supports one-tap Reject (`POST /orders/:id/reject-broadcast`)
 * - REST fallback polling (`GET /orders/broadcasts`) via Pull-to-Refresh
 */
export default function RiderAvailableScreen() {
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const { broadcastOffers, acceptOffer, declineOffer } = useRiderSocket();
  const storeOffers = useBroadcastStore((state) => state.broadcastOffers);
  const declinedOrderIds = useBroadcastStore((state) => state.declinedOrderIds);
  const highlightOrderId = useNotificationStore((state) => state.highlightOrderId);

  // REST polling fallback
  const { data: restBroadcasts, refetch: refetchBroadcasts, isRefetching } = useBroadcastOffersQuery(isOnline);

  // Combine Live Store offers (Socket + Push) and REST fallback offers
  const allOffers: RiderBroadcastPayload[] = useMemo(() => {
    if (!isOnline) return [];

    const combinedMap = new Map<string, RiderBroadcastPayload>();

    // 1. Process REST fallback offers
    const rawList = Array.isArray(restBroadcasts?.broadcasts)
      ? restBroadcasts.broadcasts
      : Array.isArray((restBroadcasts as any)?.data)
      ? (restBroadcasts as any).data
      : Array.isArray(restBroadcasts)
      ? restBroadcasts
      : [];

    for (const b of rawList as any[]) {
      if (!b) continue;
      const orderObj = b.order || b;
      const orderId = String(orderObj?.id || orderObj?._id || b?.orderId || b?.id || "");
      if (!orderId || useBroadcastStore.getState().isDeclined(orderId)) continue;

      const expTime = b.expiresAt
        ? new Date(b.expiresAt).getTime()
        : orderObj?.broadcastExpiresAt
        ? new Date(orderObj.broadcastExpiresAt).getTime()
        : Date.now() + 30000;

      combinedMap.set(orderId, {
        order: {
          id: orderId,
          orderStatus: orderObj.orderStatus || "broadcast",
          restaurantId: orderObj.restaurantId || "",
          deliveryAddress: orderObj.deliveryAddress || "Customer address",
          pinCode: orderObj.pinCode || "",
          totalAmount: orderObj.totalAmount || 0,
          riderFee: orderObj.riderFee ?? b.estimatedEarnings ?? 45,
          deliveryCharge: orderObj.deliveryCharge || 0,
          paymentMethod: orderObj.paymentMethod || "online",
          broadcastExpiresAt: expTime,
          broadcastRadiusKm: b.distanceKm ?? orderObj.broadcastRadiusKm ?? 2,
          offerDistanceKm: b.distanceKm ?? orderObj.offerDistanceKm ?? 2,
        },
        expiresAt: expTime,
        radiusKm: b.distanceKm ?? orderObj.broadcastRadiusKm ?? 2,
      });
    }

    // 2. Add Live Store offers (overrides / adds realtime socket and push broadcast offers)
    const validStoreOffers = storeOffers.filter((o) => {
      const id = String(o.order?.id || (o as any)?.id || (o as any)?.orderId || "");
      return id && !useBroadcastStore.getState().isDeclined(id);
    });

    for (const offer of validStoreOffers) {
      const id = String(offer.order?.id || (offer as any)?.id || (offer as any)?.orderId || "");
      if (id) {
        combinedMap.set(id, offer);
      }
    }

    return Array.from(combinedMap.values());
  }, [isOnline, storeOffers, restBroadcasts, declinedOrderIds]);

  const handleDecline = useCallback(
    (orderId: string) => {
      declineOffer(orderId);
    },
    [declineOffer]
  );

  const handleExpire = useCallback((orderId: string) => {
    useBroadcastStore.getState().removeBroadcastOffer(orderId);
  }, []);

  return (
    <Screen safeArea={["top"]}>
      {/* Header */}
      <RiderHeader title="Available Offers" />

      {/* Online Status Pill */}
      <View style={styles.statusPillContainer}>
        <View style={styles.statusPill}>
          <LiveBlink
            live={isOnline}
            label="Online & Searching"
            offlineLabel="Offline (Go Online on Home)"
            color="#10B981"
            offlineColor="#6B7280"
            size={8}
          />
        </View>
        <Text style={styles.offersCountText}>
          {allOffers.length}{" "}
          {allOffers.length === 1 ? "Offer" : "Offers"} Active
        </Text>
      </View>

      {allOffers.length === 0 ? (
        // Empty / Waiting State
        <View style={styles.emptyContainer}>
          <View style={styles.radarCircleOuter}>
            <View style={styles.radarCircleInner}>
              <Ionicons
                name="bicycle-outline"
                size={38}
                color={isOnline ? theme.colors.primary[500] : "#9CA3AF"}
              />
            </View>
          </View>

          <Text style={styles.emptyTitle}>
            {isOnline ? "Looking for nearby orders..." : "You are currently offline"}
          </Text>
          <Text style={styles.emptySubtitle}>
            {isOnline
              ? "New delivery offers within your radius will appear here in real-time with a 30-second accept window."
              : "Switch your status to Online from the Home tab to start receiving delivery requests."}
          </Text>
        </View>
      ) : (
        // List of Broadcast Offer Cards
        <FlatList
          data={allOffers}
          keyExtractor={(item, index) => item.order?.id || (item as any)?.id || String(index)}
          renderItem={({ item }) => {
            const itemId = String(item.order?.id || (item as any)?.id || (item as any)?.orderId || "");
            return (
              <BroadcastOrderCard
                data={item}
                onAccept={acceptOffer}
                onDecline={handleDecline}
                onExpire={handleExpire}
                isHighlighted={!!highlightOrderId && itemId === String(highlightOrderId)}
              />
            );
          }}
          contentContainerStyle={[
            styles.listContainer,
            { paddingBottom: bottomPadding },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetchBroadcasts}
              colors={[theme.colors.primary[500]]}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusPillContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
  },
  offersCountText: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: "#6B7280",
  },
  listContainer: {
    paddingVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 36,
    gap: 12,
  },
  radarCircleOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  radarCircleInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 19,
  },
});