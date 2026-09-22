import type { Socket } from "socket.io-client";

/**
 * Socket.IO Event Constants (Source of truth: SOCKET.md)
 */
export const SOCKET_EVENTS = {
  // Server -> Client Events (Customer & Rider)
  ORDER_UPDATED: "order:updated",
  NOTIFICATION_NEW: "notification:new",

  // Server -> Client Events (Rider Only)
  RIDER_BROADCAST: "rider:broadcast",
  RIDER_ASSIGNED: "rider:assigned",
  RIDER_EXPIRED: "rider:expired",

  // Client -> Server Events (Rider Only)
  DELIVERY_LOCATION: "delivery:location",
} as const;

export type SocketEventName =
  | (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS]
  | string;

// -----------------------------------------------------------------------------
// 1. Order Updated Event Types (Customer & Rider)
// -----------------------------------------------------------------------------
export type OrderEventType =
  | "order_created"
  | "status_changed"
  | "eta_updated"
  | "payment_changed"
  | "partner_assigned"
  | "partner_unassigned"
  | "location_updated"
  | "verification_requested"
  | "otp_verified"
  | "order_deleted"
  | string;

export interface PartnerLocation {
  lat: number;
  lng: number;
  updatedAt: string;
}

export interface SocketOrderPayload {
  id: string;
  orderStatus: string;
  paymentMethod?: string;
  paymentStatus?: string;
  totalAmount?: number;
  deliveryAddress?: string;
  deliveryCharge?: number;
  subtotal?: number;
  pinCode?: string;
  restaurantId?: string;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  partnerCurrentLocation?: PartnerLocation;
  deliveryVerificationCode?: string;
  deliveryVerificationVerifiedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  items?: {
    id: string | number;
    name: string;
    price: number;
    quantity: number;
    category?: string;
    isVeg?: boolean;
  }[];
  [key: string]: unknown;
}

export interface OrderUpdatedEnvelope {
  eventType: OrderEventType;
  message?: string;
  order: SocketOrderPayload;
  timestamp: string;
}

// -----------------------------------------------------------------------------
// 2. Notification Event Types (Customer & Rider)
// -----------------------------------------------------------------------------
export interface NotificationNewPayload {
  id: string;
  userId: string;
  role?: string | null;
  type: string;
  category?: string;
  priority?: "low" | "medium" | "high" | "critical" | string;
  title: string;
  message: string;
  description?: string | null;
  read: boolean;
  status?: string | null;
  actions?: { label: string; action: string }[];
  deepLink?: string | null;
  orderId?: string | null;
  timestamp: string;
}

// -----------------------------------------------------------------------------
// 3. Rider Broadcast & Offer Event Types (Rider Only)
// -----------------------------------------------------------------------------
export interface BroadcastOrderData {
  id: string;
  userId?: string;
  customerName?: string;
  customerPhone?: string;
  customerLocation?: {
    lat: number;
    lng: number;
    updatedAt?: string;
  };
  items?: {
    id: number | string;
    name: string;
    description?: string;
    price: number;
    category?: string;
    image?: string;
    rating?: number;
    vegOrNonVeg?: string;
    stock?: number;
    isAvailable?: boolean;
    restaurantId?: string;
    quantity: number;
  }[];
  subtotal?: number;
  deliveryCharge?: number;
  totalAmount: number;
  couponCode?: string | null;
  discountAmount?: number;
  deliveryAddress: string;
  pinCode?: string;
  paymentMethod: "cod" | "online" | string;
  paymentStatus?: string;
  orderStatus: string;
  restaurantId: string;
  restaurantName?: string;
  restaurantAddress?: string;
  restaurantPhone?: string;
  restaurantLocation?: {
    lat: number;
    lng: number;
  };
  createdAt?: string;
  updatedAt?: string;
  estimatedReadyAt?: string | null;
  preparingStartedAt?: string | null;
  etaExtensionsCount?: number;
  broadcastExpiresAt: number; // Epoch timestamp ms
  broadcastRadiusKm?: number;
  offerDistanceKm?: number;
  offerRadiusKm?: number;
  riderFee?: number;
  itemsCount?: number;
  expiresInSeconds?: number;
}

export interface RiderBroadcastPayload {
  order: BroadcastOrderData;
  expiresAt: number; // Epoch timestamp ms (e.g. now + 30s)
  radiusKm: number;
}

export interface RiderAssignedPayload {
  orderId: string;
  partnerId: string;
  partnerName?: string;
}

export interface RiderExpiredPayload {
  orderId: string;
}

// -----------------------------------------------------------------------------
// 4. Delivery Location Event Payload (Rider -> Server Emit)
// -----------------------------------------------------------------------------
export interface DeliveryLocationPayload {
  orderId: string;
  location: {
    lat: number;
    lng: number;
    updatedAt: string; // ISO 8601 string
  };
}

// -----------------------------------------------------------------------------
// 5. Subscription & Helper Utilities
// -----------------------------------------------------------------------------

/**
 * Generic event subscriber with automatic unsubscribe cleanup
 */
export const subscribeSocketEvent = <T = unknown>(
  socket: Socket,
  event: SocketEventName,
  callback: (data: T) => void
): (() => void) => {
  socket.on(event, callback as (...args: unknown[]) => void);
  return () => {
    socket.off(event, callback as (...args: unknown[]) => void);
  };
};

/**
 * Subscribe to order:updated event
 */
export const onOrderUpdated = (
  socket: Socket,
  callback: (data: OrderUpdatedEnvelope) => void
) => {
  return subscribeSocketEvent<OrderUpdatedEnvelope>(
    socket,
    SOCKET_EVENTS.ORDER_UPDATED,
    callback
  );
};

/**
 * Subscribe to notification:new event
 */
export const onNotificationNew = (
  socket: Socket,
  callback: (data: NotificationNewPayload) => void
) => {
  return subscribeSocketEvent<NotificationNewPayload>(
    socket,
    SOCKET_EVENTS.NOTIFICATION_NEW,
    callback
  );
};

/**
 * Subscribe to rider:broadcast event
 */
export const onRiderBroadcast = (
  socket: Socket,
  callback: (data: RiderBroadcastPayload) => void
) => {
  return subscribeSocketEvent<RiderBroadcastPayload>(
    socket,
    SOCKET_EVENTS.RIDER_BROADCAST,
    callback
  );
};

/**
 * Subscribe to rider:assigned event
 */
export const onRiderAssigned = (
  socket: Socket,
  callback: (data: RiderAssignedPayload) => void
) => {
  return subscribeSocketEvent<RiderAssignedPayload>(
    socket,
    SOCKET_EVENTS.RIDER_ASSIGNED,
    callback
  );
};

/**
 * Subscribe to rider:expired event
 */
export const onRiderExpired = (
  socket: Socket,
  callback: (data: RiderExpiredPayload) => void
) => {
  return subscribeSocketEvent<RiderExpiredPayload>(
    socket,
    SOCKET_EVENTS.RIDER_EXPIRED,
    callback
  );
};

/**
 * Emit delivery:location event from rider to server
 */
export const emitDeliveryLocation = (
  socket: Socket,
  payload: DeliveryLocationPayload
) => {
  if (!socket.connected) return;
  socket.emit(SOCKET_EVENTS.DELIVERY_LOCATION, payload);
};