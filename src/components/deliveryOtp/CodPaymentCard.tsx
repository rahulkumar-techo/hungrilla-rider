import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface CodPaymentCardProps {
  totalAmount: number;
  isOtpVerified: boolean;
  isPaymentCollected: boolean;
  isUpdatingPayment: boolean;
  onMarkPaid: () => void;
}

export default function CodPaymentCard({
  totalAmount,
  isOtpVerified,
  isPaymentCollected,
  isUpdatingPayment,
  onMarkPaid,
}: CodPaymentCardProps) {
  return (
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
        size={22}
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
            ? `₹${totalAmount} recorded as received`
            : !isOtpVerified
            ? `Verify OTP above before collecting ₹${totalAmount} cash`
            : `Collect ₹${totalAmount} cash from customer`}
        </Text>
      </View>

      {isOtpVerified && !isPaymentCollected && (
        <TouchableOpacity
          style={styles.collectPaidBtn}
          onPress={onMarkPaid}
          disabled={isUpdatingPayment}
          activeOpacity={0.8}
        >
          {isUpdatingPayment ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <View style={styles.collectPaidBtnContent}>
              <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />
              <Text style={styles.collectPaidBtnText}>Mark Paid</Text>
            </View>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  codNotice: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
  },
  codNoticePending: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1.5,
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
    fontSize: 13,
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
    paddingVertical: 8,
    borderRadius: 8,
    ...theme.shadow.sm,
  },
  collectPaidBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  collectPaidBtnText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
});
