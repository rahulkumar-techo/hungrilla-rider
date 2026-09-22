/**
 * Notification System Type Definitions
 * Standardized across Rider Mobile App and Backend Services.
 */

export type NotificationType = "order_broadcast" | "order_assigned" | "payout" | "system" | string;

export interface StandardNotificationData {
  schemaVersion?: number;
  type: NotificationType;
  orderId?: string;
  broadcastId?: string;
  screen?: "available" | "activeOrderDetails" | "done" | "notifications" | string;
  createdAt?: string;
  url?: string;
  [key: string]: any;
}

export interface PendingNotification {
  id: string;
  data: StandardNotificationData;
  title?: string | null;
  body?: string | null;
  receivedAt: number;
}

export interface InAppNotificationBanner {
  id: string;
  title: string;
  body: string;
  orderId?: string;
  screen?: string;
  type: NotificationType;
  expiresAt: number;
}

export interface NavigationContext {
  currentPathname?: string;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isOnline: boolean;
}
