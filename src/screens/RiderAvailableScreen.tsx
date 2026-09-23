import Ionicons from "@react-native-vector-icons/ionicons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { useBroadcastOffersQuery } from "@/hooks/rider/useRiderBroadcast";
import { useNotificationStore } from "@/services/push-notification/store";
import { useBroadcastStore } from "@/store/broadcast.store";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import { BroadcastOfferItem } from "@/api/rider-api.type";
import { BroadcastOrderData, RiderBroadcastPayload } from "@/utils/socketEvents";
import BroadcastOrderCard from "../components/BroadcastOrderCard";
import LiveBlink from "../components/LiveBlink";
import RiderHeader from "../components/RiderHeader";
import { useRiderSocket } from "../hooks/useRiderSocket";

const TAB_BAR_HEIGHT = 64;
const DECLINE_TTL_MS = 60000; // 60 seconds

export default function RiderAvailableScreen() {
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const { acceptOffer, declineOffer } = useRiderSocket();


  // ✅ RESOLVED: Audit Item 7 (Reactivity Bug)
  // Subscribed to `declinedOrderIds` directly so this component 
  // automatically re-renders the exact millisecond an order is declined.

  const storeOffers = useBroadcastStore((state) => state.broadcastOffers);
  const declinedOrderIds = useBroadcastStore((state) => state.declinedOrderIds);

  const highlightOrderId = useNotificationStore((state) => state.highlightOrderId);

  // REST polling fallback
  const { data: restBroadcasts, refetch: refetchBroadcasts, isRefetching } = useBroadcastOffersQuery(isOnline);

  // ✅ RESOLVED: Single Shared Clock (Eliminated per-card timer intervals)
  // Ticks every 1s globally to drive countdown badges across all cards synchronously.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Combine Live Store offers (Socket + Push) and REST fallback offers
  const allOffers: RiderBroadcastPayload[] = useMemo(() => {
    if (!isOnline) return [];

    const combinedMap = new Map<string, RiderBroadcastPayload>();

    // Helper to check the reactive decline map instead of reading stale state
    const checkIsDeclined = (id: string) => {
      const declineTime = declinedOrderIds[id];
      return declineTime && (now - declineTime <= DECLINE_TTL_MS);
    };

    // 1. Process REST fallback offers
    const rawList: BroadcastOfferItem[] = Array.isArray(restBroadcasts?.broadcasts)
      ? restBroadcasts.broadcasts
      : Array.isArray((restBroadcasts as any)?.data)
        ? (restBroadcasts as any).data
        : Array.isArray(restBroadcasts)
          ? (restBroadcasts as any)
          : [];

    for (const b of rawList) {
      if (!b) continue;
      const orderObj = b.order || b;
      const orderId = String(orderObj?.id || orderObj?._id || b?.orderId || b?.id || "");

      // ✅ RESOLVED: Check reactive state. `checkIsDeclined` uses our tracked dependency
      // rather than the anti-pattern `useBroadcastStore.getState().isDeclined()`
      if (!orderId || checkIsDeclined(orderId)) continue;

      const expTime = b.expiresAt
        ? new Date(b.expiresAt).getTime()
        : orderObj?.broadcastExpiresAt
          ? new Date(orderObj.broadcastExpiresAt).getTime()
          : 0;

      // Filter out already expired offers
      if (expTime > 0 && expTime <= now) continue;

      const validExpTime = expTime > now ? expTime : now + 30000;

      const mappedOrder: BroadcastOrderData = {
        id: orderId,
        userId: b.userId ?? orderObj.userId,
        customerName: b.customerName ?? orderObj.customerName,
        customerPhone: b.customerPhone ?? orderObj.customerPhone,
        customerLocation: b.customerLocation ?? orderObj.customerLocation,
        items: b.items ?? orderObj.items ?? [],
        subtotal: Number(b.subtotal ?? orderObj.subtotal ?? 0),
        deliveryCharge: Number(b.deliveryCharge ?? orderObj.deliveryCharge ?? 0),
        totalAmount: Number(b.totalAmount ?? orderObj.totalAmount ?? 0),
        couponCode: b.couponCode ?? orderObj.couponCode ?? null,
        discountAmount: Number(b.discountAmount ?? orderObj.discountAmount ?? 0),
        deliveryAddress: b.deliveryAddress || orderObj.deliveryAddress || "",
        pinCode: b.pinCode || orderObj.pinCode || "",
        paymentMethod: b.paymentMethod || orderObj.paymentMethod || "online",
        paymentStatus: b.paymentStatus || orderObj.paymentStatus || "",
        orderStatus: b.orderStatus || orderObj.orderStatus || "broadcast",
        restaurantId: b.restaurantId || orderObj.restaurantId || "",
        restaurantName: b.restaurantName || orderObj.restaurantName || "",
        restaurantAddress: b.restaurantAddress || orderObj.restaurantAddress || "",
        restaurantPhone: b.restaurantPhone || orderObj.restaurantPhone,
        restaurantLocation: b.restaurantLocation || orderObj.restaurantLocation,
        createdAt: b.createdAt || orderObj.createdAt,
        updatedAt: b.updatedAt || orderObj.updatedAt,
        estimatedReadyAt: b.estimatedReadyAt || orderObj.estimatedReadyAt || null,
        preparingStartedAt: b.preparingStartedAt || orderObj.preparingStartedAt || null,
        etaExtensionsCount: b.etaExtensionsCount ?? orderObj.etaExtensionsCount ?? 0,
        broadcastExpiresAt: validExpTime,
        broadcastRadiusKm: b.radiusKm ?? b.distanceKm ?? orderObj.broadcastRadiusKm ?? 2,
        offerDistanceKm: b.offerDistanceKm ?? b.distanceKm ?? b.radiusKm ?? orderObj.offerDistanceKm ?? 2,
        riderFee: Number(b.riderFee ?? orderObj.riderFee ?? 45),
      };

      combinedMap.set(orderId, {
        ...b,
        order: mappedOrder,
        expiresAt: validExpTime,
        radiusKm: b.distanceKm ?? b.radiusKm ?? orderObj.broadcastRadiusKm ?? 2,
      });
    }

    // 2. Add Live Store offers
    const validStoreOffers = storeOffers.filter((o) => {
      const id = String(o.order?.id || (o as any)?.id || (o as any)?.orderId || "");
      const expTime =
        o.expiresAt ||
        (o.order?.broadcastExpiresAt ? new Date(o.order.broadcastExpiresAt).getTime() : 0);

      return id && !checkIsDeclined(id) && (expTime === 0 || expTime > now);
    });

    for (const offer of validStoreOffers) {
      const id = String(offer.order?.id || (offer as any)?.id || (offer as any)?.orderId || "");
      if (!id) continue;

      const existingRest = combinedMap.get(id);
      if (existingRest) {
        const existingOrder: any = existingRest.order || existingRest;
        const offerOrder: any = offer.order || offer;

        combinedMap.set(id, {
          ...offer,
          ...existingRest,
          order: {
            ...offerOrder,
            ...existingOrder,
            id,
            restaurantName: existingOrder.restaurantName || offerOrder.restaurantName || "",
            restaurantAddress: existingOrder.restaurantAddress || offerOrder.restaurantAddress || "",
            deliveryAddress: existingOrder.deliveryAddress || offerOrder.deliveryAddress || "",
            pinCode: existingOrder.pinCode || offerOrder.pinCode || "",
            paymentMethod: existingOrder.paymentMethod || offerOrder.paymentMethod || "",
            totalAmount: existingOrder.totalAmount ?? offerOrder.totalAmount ?? 0,
            subtotal: existingOrder.subtotal ?? offerOrder.subtotal ?? 0,
            deliveryCharge: existingOrder.deliveryCharge ?? offerOrder.deliveryCharge ?? 0,
            riderFee: existingOrder.riderFee ?? offerOrder.riderFee ?? 45,
            items: existingOrder.items || offerOrder.items || [],
            estimatedReadyAt: existingOrder.estimatedReadyAt || offerOrder.estimatedReadyAt,
            preparingStartedAt: existingOrder.preparingStartedAt || offerOrder.preparingStartedAt,
            customerLocation: existingOrder.customerLocation || offerOrder.customerLocation,
            restaurantLocation: existingOrder.restaurantLocation || offerOrder.restaurantLocation,
            broadcastExpiresAt: existingRest.expiresAt || offer.expiresAt,
          },
          expiresAt: existingRest.expiresAt || offer.expiresAt,
          radiusKm: existingRest.radiusKm ?? offer.radiusKm ?? 2,
        });
      } else {
        combinedMap.set(id, offer);
      }
    }

    return Array.from(combinedMap.values());

    // ✅ RESOLVED: Added `declinedOrderIds` to the dependency array to ensure `useMemo` triggers on decline.
  }, [isOnline, storeOffers, restBroadcasts, now, declinedOrderIds]);

  // ✅ RESOLVED: Audit Item P0.4 (Sound Lifecycle)
  // Component-level sound looping was removed. Audio is now strictly and seamlessly
  // managed by RootLayout across all screen transitions.

  const handleDecline = useCallback(
    (orderId: string) => {
      declineOffer(orderId);
    },
    [declineOffer]
  );

  const handleExpire = useCallback((orderId: string) => {
    useBroadcastStore.getState().removeBroadcastOffer(orderId);
  }, []);


  // ✅ RESOLVED: Audit Item 12 (FlatList Keys)
  // Enforced stable key extraction without index fallbacks to prevent 
  // rendering glitches when items are rapidly added/removed.

  const keyExtractor = useCallback(
    (item: RiderBroadcastPayload) => String(item.order?.id || (item as any)?.id || (item as any)?.orderId),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: RiderBroadcastPayload }) => {
      const itemId = String(item.order?.id || (item as any)?.id || (item as any)?.orderId || "");
      return (
        <BroadcastOrderCard
          data={item}
          now={now}
          onAccept={acceptOffer}
          onDecline={handleDecline}
          onExpire={handleExpire}
          isHighlighted={!!highlightOrderId && itemId === String(highlightOrderId)}
        />
      );
    },
    [acceptOffer, handleDecline, handleExpire, highlightOrderId, now]
  );

  return (
    <Screen safeArea={["top"]}>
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
        <FlatList
          data={allOffers}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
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

          // ✅ RESOLVED: Audit Item 13 (FlatList Virtualization)
          // Tuned FlatList rendering so the JS thread isn't blocked 
          // when many broadcast offers arrive concurrently.

          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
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