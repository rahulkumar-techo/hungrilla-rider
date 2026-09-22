import { router } from "expo-router";
import { useUserStore } from "@/store/user.store";
import { deduplicationService } from "./deduplication";
import {
  handleOrderAssigned,
  handleOrderBroadcast,
  handlePayout,
  handleSystemNotification,
} from "./handlers";
import { useNotificationStore } from "./store";
import { NavigationContext, StandardNotificationData } from "./types";
import { validateNotificationPayload } from "./validation";

/**
 * Central Notification Router
 * Guarantees lifecycle awareness, authentication checks, deduplication, and safe navigation.
 */
export function handleNotification(
  rawPayload: unknown,
  isTapAction = false,
  title?: string | null,
  body?: string | null
): boolean {
  // 1. Validate incoming notification payload
  const data = validateNotificationPayload(rawPayload);
  if (!data) {
    console.warn("⚠️ [NotificationRouter] Dropped invalid or unparseable notification payload.");
    return false;
  }

  // 2. Deduplicate event
  const dedupeKey = deduplicationService.generateKey(
    isTapAction ? "tap" : "event",
    data.orderId || data.broadcastId || data.type,
    data.type
  );

  if (deduplicationService.isDuplicate(dedupeKey)) {
    return false;
  }

  // 3. Clean up human-readable title & body (avoiding raw stringified JSON bodies)
  const rawObj = typeof rawPayload === "object" && rawPayload !== null ? (rawPayload as Record<string, any>) : {};
  const displayTitle = title || rawObj.title || "Hungrilla Alert 🛵";
  let displayBody = body || rawObj.message || rawObj.body;
  if (typeof displayBody === "string" && displayBody.trim().startsWith("{")) {
    displayBody = rawObj.message || (data.orderId ? `Order #${data.orderId.slice(-6).toUpperCase()} update` : "Tap to view update");
  }

  // 4. Obtain authentication and user lifecycle state
  const userState = useUserStore.getState();
  const isAuthenticated = userState.isAuthenticated;
  const isHydrated = userState.isHydrated;
  const isOnline = userState.user?.isOnline ?? false;

  const context: NavigationContext = {
    isAuthenticated,
    isHydrated,
    isOnline,
  };

  // 5. If session is not yet hydrated or user is unauthenticated, queue as pending notification
  if (!isHydrated || !isAuthenticated) {
    useNotificationStore.getState().setPendingNotification(data, displayTitle, displayBody);
    return true;
  }

  // 6. Dispatch to dedicated business handlers
  switch (data.type) {
    case "order_broadcast":
    case "broadcast":
    case "broadcast_offer":
    case "rider:broadcast":
      handleOrderBroadcast(data, context, isTapAction, displayTitle, displayBody);
      break;

    case "order_assigned":
    case "order":
      handleOrderAssigned(data, context, isTapAction);
      break;

    case "payout":
    case "earnings":
      handlePayout(data, context);
      break;

    case "system":
    case "notification":
      handleSystemNotification(data, context);
      break;

    default:
      if (data.screen === "available") {
        handleOrderBroadcast(data, context, isTapAction, title, body);
      } else if (data.screen === "activeOrderDetails") {
        handleOrderAssigned(data, context, isTapAction);
      } else if (data.screen === "done") {
        handlePayout(data, context);
      } else if (data.url) {
        router.push(data.url as any);
      } else {
        console.warn(`⚠️ [NotificationRouter] Unrecognized notification type: ${data.type}`);
      }
      break;
  }

  return true;
}

/**
 * Replays any pending notification that arrived before authentication was hydrated.
 * Call this when user login succeeds or when root session hydration completes.
 */
export function flushPendingNotification(): void {
  const pending = useNotificationStore.getState().pendingNotification;
  if (!pending) return;

  const userState = useUserStore.getState();
  if (!userState.isHydrated || !userState.isAuthenticated) {
    return;
  }

  useNotificationStore.getState().clearPendingNotification();

  // Small timeout to guarantee navigation container is completely interactive
  setTimeout(() => {
    handleNotification(pending.data, true, pending.title, pending.body);
  }, 400);
}
