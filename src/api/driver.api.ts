import { api } from "./client";
import {
    BroadcastOffersResponse,
    CashDepositPayload,
    CashDepositsResponse,
    ClockInPayload,
    ClockInResponse,
    ClockOutPayload,
    ClockOutResponse,
    CreateSupportTicketPayload,
    CreateSupportTicketResponse,
    DeliveredItemsParams,
    DeliveredItemsResponse,
    DeliveredOrder,
    DeliveryOrderStatus,
    EmergencySosPayload,
    EmergencySosResponse,
    GeofenceArrivalPayload,
    GeofenceArrivalResponse,
    IncidentReportPayload,
    IncidentReportResponse,
    PauseBreakPayload,
    PauseBreakResponse,
    RegisterPushTokenPayload,
    RegisterPushTokenResponse,
    RejectBroadcastPayload,
    RejectBroadcastResponse,
    RiderEarningsResponse,
    RiderGoalResponse,
    RiderNotificationsResponse,
    RiderPayoutsResponse,
    ShareLocationResponse,
    SubmitCashDepositResponse,
    SupportTicketsResponse,
    TrackingRouteResponse,
    UnassignOrderPayload,
    UnassignOrderResponse,
    AssignOrderPayload,
    AssignOrderResponse,
    DeleteAccountResponse,
} from "./rider-api.type";
import { OrderResponseRequestOtp } from "../types";

export interface UpdateRiderLocationPayload {
    lat: number;
    lng: number;
    updatedAt: string; // ISO 8601 timestamp
}

export interface UpdateRiderLocationResponse {
    user: {
        id: string;
        location: {
            lat: number;
            lng: number;
            updatedAt: string;
        };
    };
}

export interface UpdateRiderProfilePayload {
    name?: string;
    phone?: string;
    profileImage?: string;
}

export interface UpdateRiderProfileResponse {
    success: boolean;
    user?: any;
    message?: string;
}


export const driverApi = {
    /**
     * @route   GET /delivery/earnings
     * @desc    Fetch current rider's earnings summary, trips, and penalties
     * @access  Private (Rider)
     */
    async getEarnings(): Promise<RiderEarningsResponse> {
        const response = await api.get<RiderEarningsResponse>("/delivery/earnings");
        return response.data;
    },
    /**
     * @route   GET /delivery/goals/today
     * @desc    Fetch current rider's goals target
     * @access  Private (Rider)
     */
    async getRiderGoal(): Promise<RiderGoalResponse> {
        const response = await api.get<RiderGoalResponse>("/delivery/goals/today");
        return response.data;
    },

    /**
     * @route   PATCH /users/:riderId/online-status
     * @desc    Toggle the rider's online/offline availability status
     * @access  Private (Rider)
     */
    async riderStatus(riderId: string, isOnline: boolean): Promise<{ success: boolean; isOnline: boolean }> {
        const response = await api.patch<{ success: boolean; isOnline: boolean }>(
            `/users/${riderId}/online-status`,
            { isOnline }
        );
        return response.data;
    },

    /**
     * @route   PATCH /users/:id/location
     * @desc    Update the rider's static/baseline GPS coordinates
     * @access  Protected (admin, or self matching :id)
     */
    async updateRiderLocation(
        id: string,
        payload: UpdateRiderLocationPayload
    ): Promise<UpdateRiderLocationResponse> {
        const response = await api.patch<UpdateRiderLocationResponse>(
            `/users/${id}/location`,
            payload
        );
        return response.data;
    },

    /**
     * @route   PATCH /users/:id/profile
     * @desc    Update rider profile image, name, or phone number
     * @access  Protected (admin, or self matching :id)
     */
    async updateRiderProfile(
        id: string,
        payload: UpdateRiderProfilePayload
    ): Promise<UpdateRiderProfileResponse> {
        const response = await api.patch<UpdateRiderProfileResponse>(
            `/users/${id}/profile`,
            payload
        );
        return response.data;
    },


    /**
       * @route   GET /orders/partner/:riderId
       * @desc    Get delivered orders assigned to the authenticated delivery partner
       * @access  Protected (delivery partner)
       * @query   status - Order status filter
       * @query   page   - Page number
       * @query   limit  - Number of orders per page
       */
    async deliveredItems({
        riderId,
        params,
    }: DeliveredItemsParams): Promise<DeliveredItemsResponse> {

        const response = await api.get<DeliveredItemsResponse>(
            `/orders/partner/${riderId}`,
            {
                params: {
                    status: params.status,
                    page: params.page,
                    limit: params.limit,
                },
            }
        );

        return response.data;
    },

    /**
     * @route   GET /notifications
     * @desc    Get rider notifications with pagination
     * @access  Private (Rider)
     * @query   page  - Page number (default: 1)
     * @query   limit - Number of notifications (default: 100)
     */
    async getNotifications(params?: {
        page?: number;
        limit?: number;
    }): Promise<RiderNotificationsResponse> {
        const response = await api.get<RiderNotificationsResponse>(
            "/notifications",
            {
                params: {
                    page: params?.page ?? 1,
                    limit: params?.limit ?? 100,
                },
            }
        );
        return response.data;
    },

    /**
     * @route   PATCH /notifications/:id/read
     * @desc    Mark a specific notification as read
     */
    async markNotificationAsRead(id: string): Promise<{ success: boolean }> {
        const response = await api.patch<{ success: boolean }>(
            `/notifications/${id}/read`
        );
        return response.data;
    },

    /**
     * @route   PATCH /notifications/read-all
     * @desc    Mark all notifications as read
     */
    async markAllNotificationsAsRead(): Promise<{ success: boolean }> {
        const response = await api.patch<{ success: boolean }>(
            "/notifications/read-all"
        );
        return response.data;
    },
    /**
     * @route   PATCH /orders/:orderId/location
     * @desc    Update delivery partner's current GPS location for an active order
     * @access  Private (Rider)
     * @payload { lat: number, lng: number, updatedAt: string }
     */
    async updateOrderLocation(
        orderId: string,
        payload: { lat: number; lng: number; updatedAt: string }
    ): Promise<{ order: DeliveredOrder }> {
        const response = await api.patch<{ order: DeliveredOrder }>(
            `/orders/${orderId}/location`,
            payload
        );
        return response.data;
    },

    /**
     * @route   GET /orders/:orderId
     * @desc    Get order details
     */
    async getOrderDetails(orderId: string): Promise<{ order: DeliveredOrder }> {
        const response = await api.get<{ order: DeliveredOrder }>(
            `/orders/${orderId}`
        );
        return response.data;
    },

    /**
     * @route   PATCH /orders/:orderId/status
     * @desc    Update active order delivery status
     */
    async updateOrderStatus(
        orderId: string,
        status: DeliveryOrderStatus
    ): Promise<{ order: DeliveredOrder }> {
        const response = await api.patch<{ order: DeliveredOrder }>(
            `/orders/${orderId}/status`,
            { status, orderStatus: status }
        );
        return response.data;
    },

    /**
     * @route   PATCH /orders/:orderId/payment
     * @desc    Updates payment status (e.g. marking COD payments as paid upon cash collection).
     * @access  Protected (delivery partner / admin)
     */
    async updatePaymentStatus(
        orderId: string,
        status: "paid" | "pending" | "failed" | string = "paid"
    ): Promise<{ order: { id: string; paymentStatus: string } }> {
        const response = await api.patch<{ order: { id: string; paymentStatus: string } }>(
            `/orders/${orderId}/payment`,
            { status, paymentStatus: status }
        );
        return response.data;
    },

    //===========OTP VERIFICATION ===============// 

    /**
     * @route   POST /orders/:orderId/delivery-verification/request
     * @desc    Generates a 6-digit OTP for secure order handover. The code is attached to the order and notified to the customer.
     */
    async requestOtp(
        orderId: string,
    ): Promise<OrderResponseRequestOtp> {
        const response = await api.post<OrderResponseRequestOtp>(
            `orders/${orderId}/delivery-verification/request`);
        return response.data;
    },
    /**
     * @route   POST /orders/:orderId/delivery-verification/verify-only
     * @desc   Validates the customer-provided OTP code without completing the order yet.
     */
    async orderOtpVerification(
        orderId: string,
        otp: string
    ): Promise<{ id: string, deliveryOtpVerified: boolean }> {
        const response = await api.post<{ id: string, deliveryOtpVerified: boolean }>(
            `orders/${orderId}/delivery-verification/verify-only`, { code: otp });
        return response.data;
    },
    /**
     * @route   POST /orders/:orderId/delivery-verification/confirm
     * @desc   Validates customer OTP, sets orderStatus to delivered, marks payment if COD, and completes the order.
     */
    async orderOtpConfirm(
        orderId: string,
        otp: string
    ): Promise<{ id: string, orderStatus: string, deliveryVerifiedAt: string }> {
        const response = await api.post<{ id: string, orderStatus: string, deliveryVerifiedAt: string }>(
            `orders/${orderId}/delivery-verification/confirm`, { code: otp });
        return response.data;
    },

    /**
     * @route   POST /orders/:orderId/accept-broadcast
     * @desc    Accepts a live broadcast delivery offer (Rider).
     * @access  Private (Rider)
     */
    async acceptBroadcast(
        orderId: string
    ): Promise<{ success: boolean; order?: DeliveredOrder }> {
        const response = await api.post<{ success: boolean; order?: DeliveredOrder }>(
            `/orders/${orderId}/accept-broadcast`
        );
        return response.data;
    },

    /**
     * @route   POST /orders/:orderId/reject-broadcast
     * @desc    Rejects/skips a live broadcast delivery offer to re-route to next rider.
     * @access  Private (Rider)
     */
    async rejectBroadcast(
        orderId: string,
        payload?: RejectBroadcastPayload
    ): Promise<RejectBroadcastResponse> {
        const response = await api.post<RejectBroadcastResponse>(
            `/orders/${orderId}/reject-broadcast`,
            payload ?? {}
        );
        return response.data;
    },

    /**
     * @route   GET /orders/broadcasts
     * @desc    REST fallback polling for nearby broadcast delivery offers.
     * @access  Private (Rider)
     */
    async getBroadcasts(): Promise<BroadcastOffersResponse> {
        const response = await api.get<BroadcastOffersResponse>("/orders/broadcasts");
        console.log("🔥 [API /orders/broadcasts RAW RESPONSE]:\n", JSON.stringify(response.data, null, 2));
        return response.data;
    },

    /**
     * @route   GET /delivery/payouts
     * @desc    Fetch bank settlements and payout history for rider.
     * @access  Private (Rider)
     */
    async getPayouts(): Promise<RiderPayoutsResponse> {
        const response = await api.get<RiderPayoutsResponse>("/delivery/payouts");
        return response.data;
    },

    /**
     * @route   GET /delivery/cash-deposits
     * @desc    Fetch cash handover / COD deposit history.
     * @access  Private (Rider)
     */
    async getCashDeposits(): Promise<CashDepositsResponse> {
        const response = await api.get<CashDepositsResponse>("/delivery/cash-deposits");
        return response.data;
    },

    /**
     * @route   POST /delivery/cash-deposits
     * @desc    Submit COD cash handover via UPI/cash drop and instantly reset limit.
     * @access  Private (Rider)
     */
    async submitCashDeposit(
        payload: CashDepositPayload
    ): Promise<SubmitCashDepositResponse> {
        const response = await api.post<SubmitCashDepositResponse>(
            "/delivery/cash-deposits",
            payload
        );
        return response.data;
    },

    /**
     * @route   POST /delivery/shifts/clock-in
     * @desc    Start rider duty shift.
     * @access  Private (Rider)
     */
    async clockIn(payload?: ClockInPayload): Promise<ClockInResponse> {
        const response = await api.post<ClockInResponse>(
            "/delivery/shifts/clock-in",
            payload ?? {}
        );
        return response.data;
    },

    /**
     * @route   POST /delivery/shifts/clock-out
     * @desc    End rider duty shift.
     * @access  Private (Rider)
     */
    async clockOut(payload?: ClockOutPayload): Promise<ClockOutResponse> {
        const response = await api.post<ClockOutResponse>(
            "/delivery/shifts/clock-out",
            payload ?? {}
        );
        return response.data;
    },

    /**
     * @route   POST /delivery/shifts/pause-break
     * @desc    Pause rider duty for meal or rest break.
     * @access  Private (Rider)
     */
    async pauseBreak(payload: PauseBreakPayload): Promise<PauseBreakResponse> {
        const response = await api.post<PauseBreakResponse>(
            "/delivery/shifts/pause-break",
            payload
        );
        return response.data;
    },

    /**
     * @route   POST /delivery/share-location
     * @desc    Generate temporary live tracking link for SMS/WhatsApp sharing.
     * @access  Private (Rider)
     */
    async shareLocation(): Promise<ShareLocationResponse> {
        const response = await api.post<ShareLocationResponse>(
            "/delivery/share-location"
        );
        return response.data;
    },

    /**
     * @route   POST /delivery/emergency-sos
     * @desc    Trigger emergency SOS broadcast with GPS coordinates and battery level.
     * @access  Private (Rider)
     */
    async emergencySos(
        payload: EmergencySosPayload
    ): Promise<EmergencySosResponse> {
        const response = await api.post<EmergencySosResponse>(
            "/delivery/emergency-sos",
            payload
        );
        return response.data;
    },

    /**
     * @route   POST /delivery/incident-report
     * @desc    Submit accident or vehicle breakdown incident report.
     * @access  Private (Rider)
     */
    async reportIncident(
        payload: IncidentReportPayload
    ): Promise<IncidentReportResponse> {
        const response = await api.post<IncidentReportResponse>(
            "/delivery/incident-report",
            payload
        );
        return response.data;
    },

    /**
     * @route   POST /orders/:orderId/geofence-arrival
     * @desc    Trigger automatic or manual arrival at restaurant pickup or customer doorstep.
     * @access  Private (Rider)
     */
    async geofenceArrival(
        orderId: string,
        payload: GeofenceArrivalPayload
    ): Promise<GeofenceArrivalResponse> {
        const response = await api.post<GeofenceArrivalResponse>(
            `/orders/${orderId}/geofence-arrival`,
            payload
        );
        return response.data;
    },

    /**
     * @route   GET /support/tickets
     * @desc    Fetch rider helpdesk support tickets.
     * @access  Private (Rider)
     */
    async getSupportTickets(): Promise<SupportTicketsResponse> {
        const response = await api.get<SupportTicketsResponse>("/support/tickets");
        return response.data;
    },

    /**
     * @route   POST /support/tickets
     * @desc    Create a new support ticket.
     * @access  Private (Rider)
     */
    async createSupportTicket(
        payload: CreateSupportTicketPayload
    ): Promise<CreateSupportTicketResponse> {
        const response = await api.post<CreateSupportTicketResponse>(
            "/support/tickets",
            payload
        );
        return response.data;
    },

    /**
     * @route   POST /notifications/register-token
     * @desc    Register Expo or FCM push notification token.
     * @access  Private (Rider)
     */
    async registerPushToken(
        payload: RegisterPushTokenPayload
    ): Promise<RegisterPushTokenResponse> {
        const response = await api.post<RegisterPushTokenResponse>(
            "/notifications/register-token",
            payload
        );
        return response.data;
    },

    /**
     * @route   GET /orders/:orderId/tracking-route
     * @desc    Fetch server-calculated live route directions, polyline, and ETA for active order.
     * @access  Private (Rider / Customer / Admin)
     */
    async getTrackingRoute(orderId: string): Promise<TrackingRouteResponse> {
        const response = await api.get<TrackingRouteResponse>(
            `/orders/${orderId}/tracking-route`
        );
        return response.data;
    },

    /**
     * @route   PATCH /orders/:orderId/unassign
     * @desc    Voluntarily unassign / drop an order back to the broadcast pool.
     * @access  Private (Rider / Admin / Vendor)
     */
    async unassignOrder(
        orderId: string,
        payload: UnassignOrderPayload
    ): Promise<UnassignOrderResponse> {
        const response = await api.patch<UnassignOrderResponse>(
            `/orders/${orderId}/unassign`,
            payload
        );
        return response.data;
    },

    /**
     * @route   PATCH /orders/:orderId/assign
     * @desc    Directly assign a delivery partner to an order.
     * @access  Private (Rider / Admin / Vendor)
     */
    async assignOrder(
        orderId: string,
        payload: AssignOrderPayload
    ): Promise<AssignOrderResponse> {
        const response = await api.patch<AssignOrderResponse>(
            `/orders/${orderId}/assign`,
            payload
        );
        return response.data;
    },

    /**
     * @route   DELETE /users/:userId/account
     * @desc    Permanently delete rider account and clear personal data (GDPR / Store compliance).
     * @access  Private (Rider)
     */
    async deleteAccount(userId: string): Promise<DeleteAccountResponse> {
        const response = await api.delete<DeleteAccountResponse>(
            `/users/${userId}/account`
        );
        return response.data;
    },
};