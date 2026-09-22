export type TripStatus = "pending" | "settled" | "cancelled" | string;
export type TripType = "trip" | "bonus" | "penalty" | string;

export interface Trip {
  id: string;
  orderId: string;
  amount: number;
  type: TripType;
  status: TripStatus;
  settlementId?: string | null;
  createdAt: string; // ISO 8601 timestamp
}

export interface Penalty {
  id: string;
  orderId?: string;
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

export interface EarningsBreakdown {
  basePay: number;
  distanceIncentive: number;
  customerTips: number;
  bonuses: number;
  penalties: number;
}

export interface RecentEarningItem {
  id: string;
  amount: number;
  type: TripType;
  status: TripStatus;
  orderId: string;
  createdAt: string;
  settlementId?: string | null;
}

export interface RecentPenaltyItem {
  id: string;
  amount: number;
  reason?: string;
  status?: string;
  orderId?: string;
  createdAt: string;
}

export interface RiderEarningsData {
  totalEarnings?: number;
  todayEarnings?: number;
  weeklyEarnings?: number;
  weekEarnings?: number;
  totalTripsToday?: number;
  completedToday?: number;
  totalTrips?: number;
  completedTrips?: number;
  totalHoursOnline?: number;
  totalPenalties?: number;
  netEarnings?: number;
  cashInHand?: number;
  maxCodLimit?: number;
  breakdown?: EarningsBreakdown;
  recentEarnings?: RecentEarningItem[];
  recentPenalties?: RecentPenaltyItem[];
  // Legacy and fallback fields
  partnerId?: string;
  riderBaseFee?: number;
  unpaidTotal?: number;
  openPenaltyTotal?: number;
  currentWeek?: CurrentWeek;
  source?: string;
  trips?: Trip[];
  penalties?: Penalty[];
  codBalance?: number;
  codCollected?: number;
  codDeposited?: number;
  pendingDeposit?: number;
  availableToDeposit?: number;
  codDepositCap?: number;
  blockedForCod?: boolean;
}

export interface RiderEarningsResponse {
  success: boolean;
  earnings?: RiderEarningsData;
  data?: RiderEarningsData;
  // Flattened fallbacks
  totalEarnings?: number;
  todayEarnings?: number;
  weeklyEarnings?: number;
  weekEarnings?: number;
  totalTripsToday?: number;
  completedToday?: number;
  totalTrips?: number;
  completedTrips?: number;
  totalHoursOnline?: number;
  totalPenalties?: number;
  netEarnings?: number;
  cashInHand?: number;
  maxCodLimit?: number;
  breakdown?: EarningsBreakdown;
  recentEarnings?: RecentEarningItem[];
  recentPenalties?: RecentPenaltyItem[];
  partnerId?: string;
  riderBaseFee?: number;
  unpaidTotal?: number;
  openPenaltyTotal?: number;
  currentWeek?: CurrentWeek;
  source?: string;
  trips?: Trip[];
  penalties?: Penalty[];
  codBalance?: number;
  codCollected?: number;
  codDeposited?: number;
  pendingDeposit?: number;
  availableToDeposit?: number;
  codDepositCap?: number;
  blockedForCod?: boolean;
}

export interface GoalTier {
  target: number;
  bonus: number;
}

export interface MilestoneItem {
  orders?: number;
  target?: number;
  bonus?: number;
  bonusAmount?: number;
  achieved?: boolean;
  isCompleted?: boolean;
}

export interface RiderGoalData {
  goalId?: string;
  targetTrips?: number;
  completedTrips?: number;
  todayTrips?: number;
  goalTarget?: number;
  bonusAmount?: number;
  targetBonus?: number;
  isGoalAchieved?: boolean;
  progressPercentage?: number;
  progressPercent?: number;
  currentTierBonus?: number;
  nextTierTarget?: number;
  nextTierBonus?: number;
  allTiers?: GoalTier[];
  expiresAt?: string;
  date?: string;
  // Legacy / fallback fields
  targetOrders?: number;
  target?: number;
  completedOrders?: number;
  current?: number;
  completionPercentage?: number;
  bonusEarned?: number;
  milestones?: MilestoneItem[];
  label?: string;
  [key: string]: any;
}

export interface RiderGoalResponse {
  success?: boolean;
  goals?: RiderGoalData;
  data?: RiderGoalData;
  // In case response fields are flattened at root level
  goalId?: string;
  targetTrips?: number;
  completedTrips?: number;
  todayTrips?: number;
  goalTarget?: number;
  bonusAmount?: number;
  targetBonus?: number;
  isGoalAchieved?: boolean;
  progressPercentage?: number;
  progressPercent?: number;
  currentTierBonus?: number;
  nextTierTarget?: number;
  nextTierBonus?: number;
  allTiers?: GoalTier[];
  expiresAt?: string;
  date?: string;
  targetOrders?: number;
  target?: number;
  completedOrders?: number;
  current?: number;
  completionPercentage?: number;
  bonusEarned?: number;
  milestones?: MilestoneItem[];
  label?: string;
  [key: string]: any;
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

// ---- Payouts & Bank Settlements ----
export interface PayoutItem {
  id: string;
  amount: number;
  status: "processed" | "pending" | "failed" | string;
  payoutDate: string; // ISO 8601
  bankAccount?: string;
  utr?: string;
  periodStart?: string;
  periodEnd?: string;
}

export interface RiderPayoutsResponse {
  success: boolean;
  payouts: PayoutItem[];
  totalPaidOut?: number;
  pendingPayout?: number;
}

// ---- COD Cash Deposits ----
export interface CashDepositItem {
  id: string;
  riderId: string;
  amount: number;
  paymentMethod: "upi" | "cash_drop" | "bank_transfer" | string;
  transactionReference?: string;
  proofImageUrl?: string;
  status: "verified" | "pending" | "rejected" | string;
  createdAt: string;
}

export interface CashDepositPayload {
  amount: number;
  paymentMethod: "upi" | "cash_drop" | "bank_transfer" | string;
  transactionReference?: string;
  proofImageUrl?: string;
}

export interface CashDepositsResponse {
  success: boolean;
  deposits: CashDepositItem[];
  totalDeposited?: number;
}

export interface SubmitCashDepositResponse {
  success: boolean;
  deposit: CashDepositItem;
  codBalance: number;
  availableToDeposit: number;
  blockedForCod: boolean;
}

// ---- Shifts & Duty ----
export interface ClockInPayload {
  lat?: number;
  lng?: number;
  batteryPercentage?: number;
}

export interface ClockInResponse {
  success: boolean;
  isOnline: boolean;
  clockedInAt: string;
  shiftId?: string;
}

export interface ClockOutPayload {
  lat?: number;
  lng?: number;
}

export interface ClockOutResponse {
  success: boolean;
  isOnline: boolean;
  clockedOutAt: string;
  hoursWorkedToday?: number;
}

export interface PauseBreakPayload {
  durationMinutes: number; // e.g. 15, 30, 45
  reason?: "lunch" | "tea" | "fuel" | "rest" | string;
}

export interface PauseBreakResponse {
  success: boolean;
  onBreak: boolean;
  breakExpiresAt: string;
}

// ---- Safety & Real-Time Tracking ----
export interface ShareLocationResponse {
  success: boolean;
  shareableUrl: string;
  expiresAt: string;
}

export interface EmergencySosPayload {
  lat: number;
  lng: number;
  batteryLevel?: number;
  orderId?: string;
  timestamp?: string;
}

export interface EmergencySosResponse {
  success: boolean;
  message?: string;
  sosId?: string;
}

export interface IncidentReportPayload {
  orderId?: string;
  incidentType: "vehicle_breakdown" | "accident" | "customer_harassment" | "food_spill" | "traffic_delay" | string;
  description: string;
  photoUrl?: string;
}

export interface IncidentReportResponse {
  success: boolean;
  reportId: string;
  message?: string;
}

export interface GeofenceArrivalPayload {
  type: "pickup" | "drop";
  lat?: number;
  lng?: number;
}

export interface GeofenceArrivalResponse {
  success: boolean;
  orderStatus?: DeliveryOrderStatus;
  arrivedAt: string;
}

// ---- Broadcast Offers & Rejection ----
export interface RejectBroadcastPayload {
  reason?: "distance_too_far" | "vehicle_issue" | "break_time" | "low_payout" | "other" | string;
}

export interface RejectBroadcastResponse {
  success: boolean;
  message?: string;
}

export interface BroadcastOfferItem {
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
    approvalStatus?: string;
    approvalNotes?: string | null;
    submittedAt?: string | null;
    quantity: number;
  }[];
  subtotal?: number;
  deliveryCharge?: number;
  totalAmount?: number;
  couponCode?: string | null;
  discountAmount?: number;
  deliveryAddress?: string;
  pinCode?: string;
  paymentMethod?: "cod" | "online" | string;
  paymentStatus?: string;
  orderStatus?: DeliveryOrderStatus | string;
  restaurantId?: string;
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
  broadcastExpiresAt?: number | string;
  expiresInSeconds?: number;
  radiusKm?: number;
  distanceKm?: number;
  offerDistanceKm?: number;
  riderFee?: number;
  // Nested fallbacks
  order?: any;
  expiresAt?: string | number;
  orderId?: string;
  _id?: string;
}

export interface BroadcastOffersResponse {
  success: boolean;
  broadcasts: BroadcastOfferItem[];
}

// ---- Support Tickets ----
export interface SupportTicketItem {
  id: string;
  userId: string;
  category: "delivery" | "payment" | "account" | "app" | "emergency" | string;
  orderId?: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed" | string;
  priority?: "low" | "medium" | "high" | "urgent" | string;
  response?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateSupportTicketPayload {
  category: "delivery" | "payment" | "account" | "app" | "emergency" | string;
  orderId?: string;
  subject: string;
  message: string;
}

export interface SupportTicketsResponse {
  success: boolean;
  tickets: SupportTicketItem[];
}

export interface CreateSupportTicketResponse {
  success: boolean;
  ticket: SupportTicketItem;
}

// ---- Push Notifications ----
export interface RegisterPushTokenPayload {
  token: string;
  deviceType?: "android" | "ios" | "web" | string;
  platform?: "ios" | "android" | string;
  appVersion?: string;
}

export interface RegisterPushTokenResponse {
  success: boolean;
}

// ---- Live Tracking Route & ETA ----
export interface TrackingRouteStep {
  index: number;
  instruction: string;
  distanceText: string;
  durationText: string;
}

export interface TrackingRouteData {
  polyline: string;
  distanceText: string;
  durationText: string;
  durationInTrafficText?: string;
  distanceMeters: number;
  durationSeconds: number;
  durationInTrafficSeconds?: number;
  trafficDelayMinutes?: number;
  trafficDelayText?: string;
  etaIso: string;
  steps: TrackingRouteStep[];
}

export interface TrackingRouteResponse {
  route: TrackingRouteData;
  fromCache?: boolean;
}

// ---- Order Assignment & Unassignment ----
export interface UnassignOrderPayload {
  partnerId: string;
  reason?: string;
}

export interface UnassignOrderResponse {
  success?: boolean;
  order: DeliveredOrder;
}

export interface AssignOrderPayload {
  partnerId: string;
  partnerName?: string;
}

export interface AssignOrderResponse {
  success?: boolean;
  order: DeliveredOrder;
}

// ---- User Account Deletion ----
export interface DeleteAccountResponse {
  success: boolean;
  message?: string;
}
