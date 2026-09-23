import { queryClient } from "@/api/query-client";
import { broadcastsKeys } from "@/hooks/rider/useRiderBroadcast";
import { useBroadcastStore } from "@/store/broadcast.store";
import { RiderBroadcastPayload } from "@/utils/socketEvents";
import { router } from "expo-router";
import { useNotificationStore } from "./store";
import { NavigationContext, StandardNotificationData } from "./types";

/**
 * Handles order broadcast notification:
 * - If already on Available screen: refreshes available list & highlights the order.
 * - If on another screen in foreground: triggers in-app banner or global modal without forcing abrupt page switch.
 * - If tapped/backgrounded: navigates to /(tabs)/available and highlights the order.
 */
export function handleOrderBroadcast(
  data: StandardNotificationData,
  context: NavigationContext,
  isTapAction = false,
  title?: string | null,
  body?: string | null
): void {
  const orderId = data.orderId;
  const isAvailableScreen =
    context.currentPathname?.includes("available") ?? false;

  // If rider is offline and this is an incoming event (not a user tap), drop it
  if (!context.isOnline && !isTapAction) {
    return;
  }

  // 1. Undecline if was previously marked
  if (orderId) {
    useBroadcastStore.getState().undecline(orderId);
    useNotificationStore.getState().setHighlightOrderId(orderId);
  }

  // 2. Invalidate and refetch authoritative REST broadcasts cache
  try {
    queryClient.invalidateQueries({ queryKey: broadcastsKeys.all });
    queryClient.refetchQueries({ queryKey: broadcastsKeys.all });
  } catch (err) {
    console.warn("⚠️ [NotificationHandler] Failed to invalidate broadcasts query:", err);
  }

  // 3. Construct and seed live broadcast payload into store
  if (orderId && context.isOnline) {
    const offer: RiderBroadcastPayload = {
      ...(data as any),
      order: {
        id: orderId,
        orderStatus: "broadcast",
        restaurantId: data.restaurantId || "",
        restaurantName: data.restaurantName || "",
        restaurantAddress: data.restaurantAddress || "",
        deliveryAddress: data.deliveryAddress || "",
        pinCode: data.pinCode || "",
        totalAmount: data.totalAmount ?? (data.amount || 0),
        riderFee: data.riderFee ?? 45,
        deliveryCharge: data.deliveryCharge ?? 0,
        paymentMethod: data.paymentMethod || "",
        broadcastExpiresAt: Date.now() + 30000,
        broadcastRadiusKm: data.radiusKm || 5,
        offerDistanceKm: data.distanceKm || 2,
        ...(data as any),
      },
      expiresAt: Date.now() + 30000,
      radiusKm: data.radiusKm || 5,
    };
    useBroadcastStore.getState().addBroadcastOffer(offer);
  }

  // 4. Navigation logic:
  if (isTapAction) {
    // When rider actively tapped the banner, navigate to Available Orders
    if (!isAvailableScreen) {
      router.push("/(tabs)/available" as any);
    }
  } else if (!isAvailableScreen && context.isOnline) {
    // In foreground on another screen (e.g. Home, Profile, Active): show non-intrusive banner
    useNotificationStore.getState().showInAppBanner({
      title: title || "New Order Available! 🚨",
      body: body || (orderId ? `Order #${orderId.slice(-6).toUpperCase()} is ready for pickup!` : "Tap to view available orders"),
      orderId,
      screen: "available",
      type: "order_broadcast",
    });
  }
}

/**
 * Handles order assigned notification:
 * - If rider explicitly tapped the notification: navigates directly to /activeOrderDetails (or /(tabs)/active).
 * - If incoming in foreground on another screen: invalidates queries and shows a non-intrusive in-app banner with tap-to-view action, avoiding sudden disruptive navigation.
 * - Always invalidates active trip queries so UI stays fresh.
 * 
 * ✅ RESOLVED: UX Protection & State Machine Alignment
 * No aggressive navigation hijacking while user is active on another screen.
 */
export function handleOrderAssigned(
  data: StandardNotificationData,
  context: NavigationContext,
  isTapAction = false,
  title?: string | null,
  body?: string | null
): void {
  const orderId = data.orderId;

  // Invalidate active delivery queries to keep state synchronized
  try {
    queryClient.invalidateQueries({ queryKey: ["deliveryOrders"] });
    queryClient.invalidateQueries({ queryKey: ["earnings"] });
    if (orderId) {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", orderId] });
    }
  } catch (err) {
    console.warn("⚠️ [NotificationHandler] Failed to invalidate active order queries:", err);
  }

  // 1. Explicit User Tap Action: Navigate to order details
  if (isTapAction) {
    if (orderId) {
      router.push({
        pathname: "/activeOrderDetails" as any,
        params: { orderId },
      });
    } else {
      router.push("/(tabs)/active" as any);
    }
    return;
  }

  // 2. Incoming in foreground while on another screen: Show non-intrusive banner
  const isOnActiveOrderScreen =
    context.currentPathname?.includes("activeOrderDetails") ||
    context.currentPathname?.includes("mapNavigation");

  if (!isOnActiveOrderScreen) {
    useNotificationStore.getState().showInAppBanner({
      title: title || "🛵 New Order Assigned!",
      body: body || (orderId ? `Order #${orderId.slice(-6).toUpperCase()} assigned to you. Tap to view.` : "New active delivery assigned."),
      orderId,
      screen: "activeOrderDetails",
      type: "order_assigned",
    });
  }
}

/**
 * Handles payout notification:
 * Navigates rider to the completed / earnings history screen on tap, or shows banner in foreground.
 */
export function handlePayout(
  _data: StandardNotificationData,
  _context: NavigationContext,
  isTapAction = false,
  title?: string | null,
  body?: string | null
): void {
  try {
    queryClient.invalidateQueries({ queryKey: ["earnings"] });
    queryClient.invalidateQueries({ queryKey: ["payouts"] });
  } catch { }

  if (isTapAction) {
    router.push("/(tabs)/done" as any);
  } else {
    useNotificationStore.getState().showInAppBanner({
      title: title || "💰 Payout Received!",
      body: body || "Your earnings deposit has been processed. Tap to view.",
      screen: "done",
      type: "payout",
    });
  }
}

/**
 * Handles general system notification:
 * Navigates rider to the notifications inbox on tap, or shows banner in foreground.
 */
export function handleSystemNotification(
  _data: StandardNotificationData,
  _context: NavigationContext,
  isTapAction = false,
  title?: string | null,
  body?: string | null
): void {
  if (isTapAction) {
    router.push("/notifications" as any);
  } else {
    useNotificationStore.getState().showInAppBanner({
      title: title || "🔔 Hungrilla Notification",
      body: body || "You have a new update. Tap to view.",
      screen: "notifications",
      type: "system",
    });
  }
}
