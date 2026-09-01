type TripStatus = "pending" | "settled" | "cancelled"; // adjust to your actual enum values
type TripType = "trip"; // extend if other types exist, e.g. "trip" | "bonus" | "penalty"

interface Trip {
  id: string;
  orderId: string;
  amount: number;
  type: TripType;
  status: TripStatus;
  settlementId: string | null;
  createdAt: string; // ISO 8601 timestamp
}

interface Penalty {
  id: string;
  orderId: string;
  amount: number;
  reason?: string;
  status?: string;
  createdAt: string;
}

export interface CurrentWeek {
  periodStart: string; // "YYYY-MM-DD"
  periodEnd: string;   // "YYYY-MM-DD"
  timezone: string;    // e.g. "Asia/Kolkata"
}

export interface RiderEarningsResponse {
  success: boolean;
  partnerId: string;
  riderBaseFee: number;
  completedToday: number;
  todayEarnings: number;
  weekEarnings: number;
  unpaidTotal: number;
  openPenaltyTotal: number;
  completedTrips: number;
  totalEarnings: number;
  currentWeek: CurrentWeek;
  source: string; // narrow to a union if you know the fixed set, e.g. "delivery_earnings" | ...
  trips: Trip[];
  penalties: Penalty[];
  codBalance: number;
  codCollected: number;
  codDeposited: number;
  pendingDeposit: number;
  availableToDeposit: number;
  codDepositCap: number;
  blockedForCod: boolean;
}

// Earning End==========>


/**
 * @route   GET /orders/partner/delivery-1
 * @desc    Get delivered orders for a delivery partner with pagination
 * @access  Protected (delivery partner)
 */

export type DeliveryOrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "picked_up"
  | "on_the_way"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface CustomerLocation {
  lat: number;
  lng: number;
  updatedAt: string;
}

export interface PartnerLocation {
  lat: number;
  lng: number;
  updatedAt: string;
}

export interface DeliveryOrderItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  vegOrNonVeg: "Veg" | "NonVeg" | "Non-Veg";
  stock: number;
  isAvailable: boolean;
  restaurantId?: string;
  quantity: number;
}

export interface DeliveredOrder {
  id: string;
  userId: string;

  customerName: string;
  customerPhone: string;

  customerLocation: CustomerLocation;

  items: DeliveryOrderItem[];

  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;

  couponCode: string | null;
  discountAmount: number;

  deliveryAddress: string;
  pinCode: string;

  paymentMethod: "cod" | "online" | string;
  paymentStatus: "paid" | "pending" | "failed" | "cod_pending" | string;

  orderStatus: DeliveryOrderStatus;

  restaurantId: string;

  createdAt: string;
  updatedAt: string;

  deliveryPartnerId: string;
  deliveryPartnerName: string;

  partnerCurrentLocation: PartnerLocation;

  deliveryVerificationCode: string | null;
  deliveryVerificationRequestedAt: string | null;
  deliveryVerificationVerifiedAt: string | null;

  estimatedReadyAt: string | null;
  preparingStartedAt: string | null;

  etaExtensionsCount: number;

  broadcastExpiresAt: string | null;
  broadcastRadiusKm: number | null;

  riderFee: number | null;
  commissionRate: number | null;
}

export interface DeliveredItemsParams {
  riderId: string;
  params: {
    status: DeliveryOrderStatus;
    page: number;
    limit: number;
  };
}

export interface DeliveredItemsResponse {
  orders: DeliveredOrder[];
  total: number;
  page: number;
  limit: number;
}

// ---- Rider Notifications Types ----

export type NotificationPriority = "low" | "medium" | "high" | "critical" | string;

export interface RiderNotificationItem {
  id: string;
  userId: string | null;
  role: string | null;
  type: string;
  category: string;
  priority: NotificationPriority;
  title: string;
  message: string;
  description: string | null;
  read: boolean;
  status: string | null;
  actions: { label?: string; action?: string; [key: string]: any }[];

  deepLink: string | null;
  orderId: string | null;
  timestamp: string; // ISO 8601 string
}

export interface RiderNotificationsResponse {
  success: boolean;
  data: RiderNotificationItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
