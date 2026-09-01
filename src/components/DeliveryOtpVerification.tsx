import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../api/rider-api.type";
import {
  useOrderOtpConfirm,
  useOrderOtpRequest,
  useOrderOtpVerification,
  useUpdateOrderPaymentStatus,
} from "../hooks/useOtpVerification";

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
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ STEP 1: Request / Resend OTP (with 30s Cooldown to prevent 429 errors) │
 * │                                  ▼                                      │
 * │ STEP 2: Enter & Verify Customer OTP (POST .../verify-only)              │
 * │                                  ▼                                      │
 * │ STEP 3: If COD: Cash Payment Collection (Gated by verified OTP)        │
 * │                                  ▼                                      │
 * │ STEP 4: Confirm & Complete Delivery (POST .../confirm)                  │
 * └─────────────────────────────────────────────────────────────────────────┘
 */
export default function DeliveryOtpVerification({
  order,
  onDeliverySuccess,
  onShowToast,
}: DeliveryOtpVerificationProps) {
  // ---------------------------------------------------------------------------
  // State Management
  // ---------------------------------------------------------------------------
  const [otp, setOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [localPaymentCollected, setLocalPaymentCollected] = useState(false);
  const isPaymentCollected =
    order.paymentStatus?.toLowerCase() === "paid" || localPaymentCollected;
  const setIsPaymentCollected = setLocalPaymentCollected;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [otpSentMessage, setOtpSentMessage] = useState<string | null>(null);

  // Cooldown timer (in seconds) to prevent spamming OTP requests and hitting 429 rate limit
  const [resendCooldown, setResendCooldown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mutations
  const requestOtpMutation = useOrderOtpRequest();
  const verifyOtpMutation = useOrderOtpVerification();
  const confirmOtpMutation = useOrderOtpConfirm();
  const updatePaymentMutation = useUpdateOrderPaymentStatus();

  const isCOD = order.paymentMethod?.toLowerCase() === "cod";

  // ---------------------------------------------------------------------------
  // 30-Second Cooldown Countdown Timer
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (resendCooldown > 0) {
      timerRef.current = setTimeout(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [resendCooldown]);

  // ---------------------------------------------------------------------------
  // STEP 1: Request / Resend OTP to Customer
  // ---------------------------------------------------------------------------
  const handleRequestOtp = useCallback(async () => {
    // Prevent request if cooldown is active or network request is in-flight
    if (resendCooldown > 0 || requestOtpMutation.isPending) return;

    setErrorMessage(null);
    setOtpSentMessage(null);

    try {
      await requestOtpMutation.mutateAsync({ orderId: order.id });
      // Start 30s local cooldown to prevent 429 Too Many Requests
      setResendCooldown(30);
      setOtpSentMessage("OTP code has been sent to the customer's device!");
      onShowToast?.("OTP code sent to the customer's device!", "notification");
    } catch (err: any) {
      const isRateLimited = err?.response?.status === 429;
      const msg = isRateLimited
        ? "Too many OTP requests. Please wait a moment before trying again."
        : err?.response?.data?.message ||
          err?.message ||
          "Failed to send OTP to customer";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      if (isRateLimited) {
        // Enforce 30s cooldown on rate-limit response
        setResendCooldown(30);
      }
    }
  }, [order.id, resendCooldown, requestOtpMutation, onShowToast]);

  // ---------------------------------------------------------------------------
  // STEP 2: Verify OTP Code Only (Pre-delivery verification)
  // ---------------------------------------------------------------------------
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
    console.log("[DeliveryOtpVerification] Verifying OTP:\n" + JSON.stringify({ orderId: order.id, otp: trimmedOtp }, null, 2));
    try {
      const res = await verifyOtpMutation.mutateAsync({
        orderId: order.id,
        otp: trimmedOtp,
      });
      console.log("[DeliveryOtpVerification] Verify OTP Success:\n" + JSON.stringify(res, null, 2));

      if (res?.deliveryOtpVerified !== false) {
        setIsOtpVerified(true);
        setErrorMessage(null);
        onShowToast?.("OTP verified successfully!", "success");
      }
    } catch (err: any) {
      console.log("[DeliveryOtpVerification] Verify OTP Error:\n" + JSON.stringify(err?.response?.data || err?.message || err, null, 2));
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
  }, [otp, order.id, verifyOtpMutation, onShowToast]);

  // ---------------------------------------------------------------------------
  // STEP 3: Collect Cash Payment (Only allowed after OTP verification for COD)
  // ---------------------------------------------------------------------------
  const handleMarkPaymentPaid = useCallback(async () => {
    // Gate: Without OTP verification, rider cannot mark COD as paid
    if (!isOtpVerified) {
      const msg = "Please verify customer OTP first before marking payment as collected.";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      return;
    }

    setErrorMessage(null);
    console.log("[DeliveryOtpVerification] Marking payment as paid:\n" + JSON.stringify({ orderId: order.id }, null, 2));
    try {
      const res = await updatePaymentMutation.mutateAsync({
        orderId: order.id,
        status: "paid",
      });
      console.log("[DeliveryOtpVerification] Mark Paid Success:\n" + JSON.stringify(res, null, 2));
      setIsPaymentCollected(true);
      onShowToast?.("Cash payment collected successfully!", "success");
    } catch (err: any) {
      console.log("[DeliveryOtpVerification] Mark Paid Error:\n" + JSON.stringify(err?.response?.data || err?.message || err, null, 2));
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update payment status";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
    }
  }, [isOtpVerified, order.id, updatePaymentMutation, setIsPaymentCollected, onShowToast]);

  // ---------------------------------------------------------------------------
  // STEP 4: Confirm Handover & Finalize Delivery (Complete order)
  // ---------------------------------------------------------------------------
  const handleConfirmDelivery = useCallback(async () => {
    Keyboard.dismiss();
    const trimmedOtp = otp.trim();

    if (!trimmedOtp || trimmedOtp.length < 4) {
      const msg = "Please enter the OTP provided by the customer";
      setErrorMessage(msg);
      onShowToast?.(msg, "error");
      return;
    }

    setErrorMessage(null);
    console.log("[DeliveryOtpVerification] Confirming delivery:\n" + JSON.stringify({ orderId: order.id, otp: trimmedOtp }, null, 2));
    try {
      const res = await confirmOtpMutation.mutateAsync({
        orderId: order.id,
        otp: trimmedOtp,
      });
      console.log("[DeliveryOtpVerification] Confirm Delivery Success:\n" + JSON.stringify(res, null, 2));
      onShowToast?.("Order delivered and completed successfully!", "success");
      // Trigger success navigation
      onDeliverySuccess();
    } catch (err: any) {
      console.log("[DeliveryOtpVerification] Confirm Delivery Error:\n" + JSON.stringify(err?.response?.data || err?.message || err, null, 2));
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
      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 1. Header: Delivery Handover Title & Verification Status Badge       */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <View style={styles.headerRow}>
        <View style={[styles.iconCircle, isOtpVerified && styles.iconCircleVerified]}>
          <Ionicons
            name={isOtpVerified ? "checkmark-done" : "shield-checkmark"}
            size={20}
            color={isOtpVerified ? "#059669" : "#10B981"}
          />
        </View>
        <View style={styles.headerInfo}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.title}>Delivery Handover Verification</Text>
            {isOtpVerified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" />
                <Text style={styles.verifiedBadgeText}>OTP VERIFIED</Text>
              </View>
            )}
          </View>
          <Text style={styles.subtitle}>
            {isOtpVerified
              ? isCOD && !isPaymentCollected
                ? "OTP verified! Collect cash from customer & complete delivery."
                : "OTP verified! Hand over the package and complete delivery."
              : "Ask the customer for their delivery verification OTP code."}
          </Text>
        </View>
      </View>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 2. OTP Input Field & Request / Resend Trigger with Cooldown         */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <View style={styles.inputSection}>
        <View style={styles.inputHeaderRow}>
          <Text style={styles.inputLabel}>Customer Verification OTP</Text>
          <TouchableOpacity
            onPress={handleRequestOtp}
            disabled={resendCooldown > 0 || requestOtpMutation.isPending}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.requestOtpLink,
                (resendCooldown > 0 || requestOtpMutation.isPending) &&
                  styles.requestOtpLinkDisabled,
              ]}
            >
              {requestOtpMutation.isPending
                ? "Sending..."
                : resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : "Send / Resend OTP"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.inputContainer, isOtpVerified && styles.inputContainerVerified]}>
          <Ionicons
            name={isOtpVerified ? "shield-checkmark" : "key-outline"}
            size={20}
            color={isOtpVerified ? "#059669" : theme.colors.text.tertiary}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.textInput}
            placeholder="e.g. 4829"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            returnKeyType="done"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChangeText={(text) => {
              setOtp(text);
              setIsOtpVerified(false);
              if (errorMessage) setErrorMessage(null);
            }}
            onSubmitEditing={isOtpVerified ? handleConfirmDelivery : handleVerifyOtp}
            editable={!isPending}
          />
          {otp.length > 0 && !isPending && (
            <TouchableOpacity
              onPress={() => {
                setOtp("");
                setIsOtpVerified(false);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 3. COD Payment Collection Box (Gated by OTP verification)           */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {isCOD && (
        <View
          style={[
            styles.codNotice,
            isPaymentCollected
              ? styles.codNoticePaid
              : !isOtpVerified
              ? styles.codNoticeLocked
              : styles.codNoticePending,
          ]}
        >
          <Ionicons
            name={
              isPaymentCollected
                ? "checkmark-circle"
                : !isOtpVerified
                ? "lock-closed-outline"
                : "cash-outline"
            }
            size={20}
            color={
              isPaymentCollected
                ? "#059669"
                : !isOtpVerified
                ? "#6B7280"
                : "#D97706"
            }
          />
          <View style={styles.codNoticeContent}>
            <Text
              style={[
                styles.codNoticeTitle,
                isPaymentCollected && styles.codNoticeTitlePaid,
                !isOtpVerified && !isPaymentCollected && styles.codNoticeTitleLocked,
              ]}
            >
              {isPaymentCollected
                ? "Cash Collected (Paid)"
                : !isOtpVerified
                ? "Cash Collection Locked"
                : "Cash On Delivery (COD)"}
            </Text>
            <Text
              style={[
                styles.codNoticeAmount,
                isPaymentCollected && styles.codNoticeAmountPaid,
                !isOtpVerified && !isPaymentCollected && styles.codNoticeAmountLocked,
              ]}
            >
              {isPaymentCollected
                ? `₹${order.totalAmount} recorded as received`
                : !isOtpVerified
                ? `Verify OTP above before collecting ₹${order.totalAmount} cash`
                : `Collect ₹${order.totalAmount} cash before handing over order`}
            </Text>
          </View>

          {isOtpVerified && !isPaymentCollected && (
            <TouchableOpacity
              style={styles.collectPaidBtn}
              onPress={handleMarkPaymentPaid}
              disabled={updatePaymentMutation.isPending}
              activeOpacity={0.8}
            >
              {updatePaymentMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.collectPaidBtnText}>Mark Paid</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Error Message Notice */}
      {errorMessage && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={16} color="#DC2626" />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {/* OTP Sent Success Notice */}
      {otpSentMessage && !errorMessage && (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={16} color="#059669" />
          <Text style={styles.successText}>{otpSentMessage}</Text>
        </View>
      )}

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 4. Sequential Action Buttons                                       */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <View style={styles.buttonRow}>
        {/* Step 2: Verify OTP Button */}
        {!isOtpVerified && (
          <TouchableOpacity
            style={[
              styles.verifyBtn,
              (otp.trim().length < 4 || isPending) && styles.btnDisabled,
            ]}
            onPress={handleVerifyOtp}
            disabled={otp.trim().length < 4 || isPending}
            activeOpacity={0.8}
          >
            {verifyOtpMutation.isPending ? (
              <ActivityIndicator size="small" color="#111827" />
            ) : (
              <>
                <Ionicons name="scan-outline" size={16} color="#111827" />
                <Text style={styles.verifyBtnText}>Verify OTP</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* Step 4: Confirm & Complete Delivery Button */}
        <TouchableOpacity
          style={[
            styles.confirmBtn,
            (!isOtpVerified && otp.trim().length < 4) || isPending ? styles.btnDisabled : null,
          ]}
          onPress={handleConfirmDelivery}
          disabled={(!isOtpVerified && otp.trim().length < 4) || isPending}
          activeOpacity={0.85}
        >
          {confirmOtpMutation.isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
              <Text style={styles.confirmBtnText}>
                {isOtpVerified ? "Complete Delivery" : "Verify & Complete"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  iconCircleVerified: {
    backgroundColor: "#DCFCE7",
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  title: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: 16,
  },

  // Input Field
  inputSection: {
    gap: 6,
  },
  inputHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
  },
  requestOtpLink: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
  requestOtpLinkDisabled: {
    color: theme.colors.text.disabled,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  inputContainerVerified: {
    borderColor: "#10B981",
    backgroundColor: "#F0FDF4",
  },
  inputIcon: {
    marginRight: 2,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    letterSpacing: 4,
  },

  // COD Section
  codNotice: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 10,
  },
  codNoticePending: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  codNoticeLocked: {
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  codNoticePaid: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  codNoticeContent: {
    flex: 1,
    gap: 2,
  },
  codNoticeTitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
  },
  codNoticeTitleLocked: {
    color: "#4B5563",
  },
  codNoticeTitlePaid: {
    color: "#065F46",
  },
  codNoticeAmount: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#B45309",
  },
  codNoticeAmountLocked: {
    color: "#6B7280",
  },
  codNoticeAmountPaid: {
    color: "#047857",
  },
  collectPaidBtn: {
    backgroundColor: "#D97706",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  collectPaidBtnLocked: {
    backgroundColor: "#E5E7EB",
  },
  collectPaidBtnText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  collectPaidBtnTextLocked: {
    color: "#9CA3AF",
  },

  // Notices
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

  // Action Buttons
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
  verifyBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    gap: 6,
  },
  verifyBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  confirmBtn: {
    flex: 1.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: 12,
    backgroundColor: "#10B981",
    gap: 6,
    ...theme.shadow.sm,
  },
  confirmBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  btnDisabled: {
    opacity: 0.5,
  },
});
