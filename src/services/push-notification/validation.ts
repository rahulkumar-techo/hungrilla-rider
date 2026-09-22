import { StandardNotificationData } from "./types";

/**
 * Safely parses any string that might be a JSON object, handling nested/double stringified strings.
 */
export function tryParseJson(value: unknown): Record<string, any> | null {
  if (!value) return null;
  if (typeof value === "object" && value !== null) return value as Record<string, any>;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        if (typeof parsed === "string") {
          return tryParseJson(parsed);
        }
        if (typeof parsed === "object" && parsed !== null) {
          return parsed;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Validates and sanitizes incoming notification payloads.
 * Unpacks nested JSON strings (e.g. dataString, body, data) from FCM/Expo notifications.
 * Never throws — returns sanitized data or null if completely invalid.
 */
export function validateNotificationPayload(
  rawPayload: unknown
): StandardNotificationData | null {
  if (!rawPayload) {
    return null;
  }

  // Parse root if rawPayload itself is a JSON string
  const rootObject = typeof rawPayload === "string" ? tryParseJson(rawPayload) : (rawPayload as Record<string, any>);
  if (!rootObject || typeof rootObject !== "object") {
    return null;
  }

  // Extract and merge possible nested stringified JSON fields
  const dataStringObj = typeof rootObject.dataString === "string" ? tryParseJson(rootObject.dataString) : null;
  const bodyObj = typeof rootObject.body === "string" ? tryParseJson(rootObject.body) : null;
  const nestedDataObj = typeof rootObject.data === "string" ? tryParseJson(rootObject.data) : (typeof rootObject.data === "object" ? rootObject.data : null);
  const payloadObj = typeof rootObject.payload === "string" ? tryParseJson(rootObject.payload) : (typeof rootObject.payload === "object" ? rootObject.payload : null);
  const customDataObj = typeof rootObject.customData === "string" ? tryParseJson(rootObject.customData) : (typeof rootObject.customData === "object" ? rootObject.customData : null);

  // Merge from lowest to highest precedence
  const merged: Record<string, any> = {
    ...rootObject,
    ...(nestedDataObj || {}),
    ...(payloadObj || {}),
    ...(customDataObj || {}),
    ...(bodyObj || {}),
    ...(dataStringObj || {}),
  };

  // Extract raw type
  let rawType = merged.type || rootObject.type || nestedDataObj?.type || bodyObj?.type || dataStringObj?.type;

  // Extract target screen & fix typos like "avvailable"
  let screen: string | undefined = merged.screen || rootObject.screen || nestedDataObj?.screen || bodyObj?.screen || dataStringObj?.screen;
  if (typeof screen === "string") {
    screen = screen.trim();
    if (screen === "avvailable") screen = "available";
    if (screen === "active") screen = "activeOrderDetails";
    if (screen === "earnings") screen = "done";
  }

  // Fallback type inference from screen or orderId if missing
  if (!rawType || typeof rawType !== "string") {
    if (screen === "available" || merged.orderId || rootObject.orderId) {
      rawType = "order_broadcast";
    } else if (screen === "activeOrderDetails") {
      rawType = "order_assigned";
    } else if (screen === "done") {
      rawType = "payout";
    } else if (screen === "notifications") {
      rawType = "system";
    }
  }

  if (!rawType || typeof rawType !== "string") {
    return null;
  }

  const type = rawType.trim();

  // Validate schema version (default 1)
  const schemaVersion = typeof merged.schemaVersion === "number" ? merged.schemaVersion : 1;
  if (schemaVersion > 2) {
    return null;
  }

  // Extract orderId / broadcastId
  const rawOrderId = merged.orderId || rootObject.orderId || nestedDataObj?.orderId || bodyObj?.orderId || dataStringObj?.orderId;
  const orderId = typeof rawOrderId === "string" && rawOrderId.trim() ? rawOrderId.trim() : undefined;

  const rawBroadcastId = merged.broadcastId || rootObject.broadcastId || nestedDataObj?.broadcastId || bodyObj?.broadcastId || dataStringObj?.broadcastId;
  const broadcastId = typeof rawBroadcastId === "string" && rawBroadcastId.trim() ? rawBroadcastId.trim() : undefined;

  // Default screen mapping based on standard notification type if not already specified
  if (!screen) {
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
    typeof merged.createdAt === "string"
      ? merged.createdAt
      : new Date().toISOString();

  const validated: StandardNotificationData = {
    ...merged,
    schemaVersion,
    type,
    orderId,
    broadcastId,
    screen,
    createdAt,
  };

  return validated;
}
