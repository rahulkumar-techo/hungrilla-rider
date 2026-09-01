import { useMutation, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "../api/driver.api";
import { deliveryOrdersKeys, earningsKeys } from "./userRider";
import { OrderResponseRequestOtp } from "../types";

/**
 * Mutation to request/generate a delivery verification OTP from backend and notify customer.
 */
export const useOrderOtpRequest = () => {
  const queryClient = useQueryClient();
  return useMutation<
    OrderResponseRequestOtp,
    Error,
    string | { orderId: string }
  >({
    mutationFn: (param) => {
      const orderId = typeof param === "string" ? param : param.orderId;
      return driverApi.requestOtp(orderId);
    },
    onSuccess: (_data, variables) => {
      const orderId = typeof variables === "string" ? variables : variables.orderId;
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", orderId] });
    },
  });
};

/**
 * Mutation to verify customer OTP code without finalizing the order yet.
 */
export const useOrderOtpVerification = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { id: string; deliveryOtpVerified: boolean },
    Error,
    { orderId: string; otp: string }
  >({
    mutationFn: ({ orderId, otp }) => driverApi.orderOtpVerification(orderId, otp),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
    },
  });
};

/**
 * Mutation to validate customer OTP, mark order as delivered, process COD payment and complete order.
 */
export const useOrderOtpConfirm = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { id: string; orderStatus: string; deliveryVerifiedAt: string },
    Error,
    { orderId: string; otp: string }
  >({
    mutationFn: ({ orderId, otp }) => driverApi.orderOtpConfirm(orderId, otp),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Mutation to update payment status (e.g. marking COD as paid upon cash collection).
 */
export const useUpdateOrderPaymentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { order: { id: string; paymentStatus: string } },
    Error,
    { orderId: string; status?: "paid" | "pending" | "failed" | string }
  >({
    mutationFn: ({ orderId, status = "paid" }) =>
      driverApi.updatePaymentStatus(orderId, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

