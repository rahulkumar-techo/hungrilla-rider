/**
 * Backwards-compatible re-export of Push Notification Service.
 * Canonical modular implementation resides in `@/services/push-notification`.
 */
import { pushNotificationService } from "./push-notification";

export * from "./push-notification";
export default pushNotificationService;
