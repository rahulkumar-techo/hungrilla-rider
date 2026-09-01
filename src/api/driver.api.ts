import { api } from "./client";
import {
    DeliveredItemsParams,
    DeliveredItemsResponse,
    DeliveredOrder,
    DeliveryOrderStatus,
    RiderEarningsResponse,
    RiderNotificationsResponse,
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
};