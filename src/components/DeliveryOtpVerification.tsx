import React, { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../api/rider-api.type";
import {
  useOrderOtpConfirm,
  useOrderOtpRequest,
  useOrderOtpVerification,
  useUpdateOrderPaymentStatus,
} from "../hooks/useOtpVerification";
import {
  CodPaymentCard,
  DeliveryOtpActions,
  OtpHeader,
  OtpInputField,
} from "./deliveryOtp";

interface DeliveryOtpVerificationProps {
  order: DeliveredOrder;
  onDeliverySuccess: () => void;
  onShowToast?: (message: string, type?: "notification" | "success" | "error") => void;
}

/**
 * DeliveryOtpVerification Component
 *
 * Implements a strict, sequential Step-by-Step handover and payment flow:
 *
 * 1. Request / Resend OTP (with 30s cooldown to prevent 429 errors).
 * 2. Enter & Verify Customer OTP (POST .../delivery-verification/verify-only).
 * 3. If COD: Cash Payment Collection & Mark Paid (PATCH /orders/:id/payment).
 *    Delivery cannot complete until COD payment is marked as paid.
 * 4. Confirm & Complete Delivery (POST .../delivery-verification/confirm) -> redirects to Done screen.
 */
export default function DeliveryOtpVerification({
  order,
  onDeliverySuccess,
  onShowToast,
}: DeliveryOtpVerificationProps) {
  const [otp, setOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [localPaymentCollected, setLocalPaymentCollected] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [otpSentMessage, setOtpSentMessage] = useState<string | null>(null);

  const [resendCooldown, setResendCooldown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestOtpMutation = useOrderOtpRequest();
  const verifyOtpMutation = useOrderOtpVerification();
  const confirmOtpMutation = useOrderOtpConfirm();
  const updatePaymentMutation = useUpdateOrderPaymentStatus();

  const isCOD = order.paymentMethod?.toLowerCase() === "cod";
  const isPaymentCollected =
    order.paymentStatus?.toLowerCase() === "paid" || localPaymentCollected;

  // 30-Second Cooldown Countdown Timer
  useEffect(() => {
    if (resendCooldown > 0) {
      timerRef.current = setTimeout(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [resendCooldown]);

  // STEP 1: Request / Resend OTP
  const handleRequestOtp = useCallback(async () => {
    if (resendCooldown > 0 || requestOtpMutation.isPending) return;

    setErrorMessage(null);
    setOtpSentMessage(null);

    try {
      await requestOtpMutation.mutateAsync({ orderId: order.id });
      setResendCooldown(30);
      setOtpSentMessage("OTP code has been sent to the customer's device!");
      onShowToast?.("OTP code sent to the customer's device!", "notification");
    } catch (err: any) {
      const isRateLimited = err?.response?.status === 429;
      const msg = isRateLimited
        ? "Too many OTP requests. Please wait a moment before trying again."
        : err?.response?.data?.message || err?.message || "Failed to send OTP to customer";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      if (isRateLimited) setResendCooldown(30);
    }
  }, [order.id, resendCooldown, requestOtpMutation, onShowToast]);

  // STEP 2: Verify OTP Code Only
  const handleVerifyOtp = useCallback(async () => {
    Keyboard.dismiss();
    const trimmedOtp = otp.trim();
    if (!trimmedOtp || trimmedOtp.length < 4) {
      const msg = "Please enter the complete 4-6 digit OTP";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      return;
    }

    setErrorMessage(null);
    try {
      const res = await verifyOtpMutation.mutateAsync({
        orderId: order.id,
        otp: trimmedOtp,
      });

      if (res?.deliveryOtpVerified !== false) {
        setIsOtpVerified(true);
        setErrorMessage(null);
        if (isCOD && !isPaymentCollected) {
          onShowToast?.(
            "OTP verified! Collect cash and tap Mark Paid.",
            "success"
          );
        } else {
          onShowToast?.("OTP verified successfully!", "success");
        }
      }
    } catch (err: any) {
      const isRateLimited = err?.response?.status === 429;
      const msg = isRateLimited
        ? "Too many verification attempts. Please wait a moment."
        : err?.response?.data?.message ||
          err?.message ||
          "Invalid OTP code. Please re-check with customer.";
      setErrorMessage(msg);
      setIsOtpVerified(false);
      onShowToast?.(msg, "error");
    }
  }, [otp, order.id, isCOD, isPaymentCollected, verifyOtpMutation, onShowToast]);

  // STEP 3: Collect Cash Payment (Mark Paid for COD)
  const handleMarkPaymentPaid = useCallback(async () => {
    if (!isOtpVerified) {
      const msg = "Please verify customer OTP first before marking payment as collected.";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      return;
    }

    setErrorMessage(null);
    try {
      await updatePaymentMutation.mutateAsync({
        orderId: order.id,
        status: "paid",
      });
      setLocalPaymentCollected(true);
      onShowToast?.("Cash payment collected & marked as Paid!", "success");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update payment status";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
    }
  }, [isOtpVerified, order.id, updatePaymentMutation, onShowToast]);

  // STEP 4: Confirm Handover & Finalize Delivery (Redirects to Done Screen)
  const handleConfirmDelivery = useCallback(async () => {
    Keyboard.dismiss();
    const trimmedOtp = otp.trim();

    if (!trimmedOtp || trimmedOtp.length < 4) {
      const msg = "Please enter the OTP provided by the customer";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      return;
    }

    // Gate: COD must be marked as Paid before completion & redirect
    if (isCOD && !isPaymentCollected) {
      const msg = "Please collect cash and mark payment as Paid before completing delivery.";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      return;
    }

    setErrorMessage(null);
    try {
      await confirmOtpMutation.mutateAsync({
        orderId: order.id,
        otp: trimmedOtp,
      });
      onShowToast?.("Order delivered and completed successfully!", "success");
      onDeliverySuccess();
    } catch (err: any) {
      const isRateLimited = err?.response?.status === 429;
      const msg = isRateLimited
        ? "Too many requests. Please wait a moment."
        : err?.response?.data?.message ||
          err?.message ||
          "Failed to confirm delivery. Please verify OTP.";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
    }
  }, [
    otp,
    order.id,
    isCOD,
    isPaymentCollected,
    confirmOtpMutation,
    onDeliverySuccess,
    onShowToast,
  ]);

  const isPending =
    requestOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    confirmOtpMutation.isPending ||
    updatePaymentMutation.isPending;

  return (
    <View style={styles.card}>
      <OtpHeader
        isOtpVerified={isOtpVerified}
        isCOD={isCOD}
        isPaymentCollected={isPaymentCollected}
      />

      <OtpInputField
        otp={otp}
        isOtpVerified={isOtpVerified}
        resendCooldown={resendCooldown}
        isRequestPending={requestOtpMutation.isPending}
        disabled={isPending}
        onChangeOtp={(text) => {
          setOtp(text);
          setIsOtpVerified(false);
          if (errorMessage) setErrorMessage(null);
        }}
        onRequestOtp={handleRequestOtp}
        onSubmit={isOtpVerified ? handleConfirmDelivery : handleVerifyOtp}
      />

      {isCOD && (
        <CodPaymentCard
          totalAmount={order.totalAmount}
          isOtpVerified={isOtpVerified}
          isPaymentCollected={isPaymentCollected}
          isUpdatingPayment={updatePaymentMutation.isPending}
          onMarkPaid={handleMarkPaymentPaid}
        />
      )}

      {errorMessage && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={16} color="#DC2626" />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {otpSentMessage && !errorMessage && (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={16} color="#059669" />
          <Text style={styles.successText}>{otpSentMessage}</Text>
        </View>
      )}

      <DeliveryOtpActions
        isOtpVerified={isOtpVerified}
        isCOD={isCOD}
        isPaymentCollected={isPaymentCollected}
        otpLength={otp.trim().length}
        isVerifyingOtp={verifyOtpMutation.isPending}
        isConfirmingDelivery={confirmOtpMutation.isPending}
        isUpdatingPayment={updatePaymentMutation.isPending}
        onVerifyOtp={handleVerifyOtp}
        onConfirmDelivery={handleConfirmDelivery}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 14,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  errorText: {
    flex: 1,
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#DC2626",
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  successText: {
    flex: 1,
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#059669",
  },
});
