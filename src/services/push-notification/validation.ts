import { StandardNotificationData } from "./types";

/**
 * Validates and sanitizes incoming notification payloads.
 * Never throws — returns sanitized data or null if completely invalid.
 */
export function validateNotificationPayload(
  rawPayload: unknown
): StandardNotificationData | null {
  if (!rawPayload || typeof rawPayload !== "object") {
    console.warn("⚠️ [NotificationValidator] Ignored empty or non-object payload:", rawPayload);
    return null;
  }

  const payload = rawPayload as Record<string, any>;

  // Extract type
  const rawType = payload.type || payload.data?.type;
  if (!rawType || typeof rawType !== "string") {
    console.warn("⚠️ [NotificationValidator] Missing or invalid notification type:", payload);
    return null;
  }

  const type = rawType.trim();

  // Validate schema version if present (default to 1)
  const schemaVersion = typeof payload.schemaVersion === "number" ? payload.schemaVersion : 1;
  if (schemaVersion > 2) {
    console.warn("⚠️ [NotificationValidator] Unsupported future schemaVersion:", schemaVersion);
    return null;
  }

  // Extract orderId / broadcastId
  const orderId =
    typeof payload.orderId === "string" && payload.orderId.trim()
      ? payload.orderId.trim()
      : typeof payload.data?.orderId === "string"
      ? payload.data.orderId.trim()
      : undefined;

  const broadcastId =
    typeof payload.broadcastId === "string" && payload.broadcastId.trim()
      ? payload.broadcastId.trim()
      : typeof payload.data?.broadcastId === "string"
      ? payload.data.broadcastId.trim()
      : undefined;

  // Extract target screen
  let screen = payload.screen || payload.data?.screen;
  if (typeof screen !== "string") {
    // Default screen mapping based on standard notification type
    if (type === "order_broadcast" || type === "broadcast" || type === "broadcast_offer" || type === "rider:broadcast") {
      screen = "available";
    } else if (type === "order_assigned" || type === "order") {
      screen = "activeOrderDetails";
    } else if (type === "payout" || type === "earnings") {
      screen = "done";
    } else if (type === "system" || type === "notification") {
      screen = "notifications";
    }
  }

  const createdAt =
    typeof payload.createdAt === "string"
      ? payload.createdAt
      : new Date().toISOString();

  const validated: StandardNotificationData = {
    ...payload,
    schemaVersion,
    type,
    orderId,
    broadcastId,
    screen,
    createdAt,
  };

  return validated;
}
