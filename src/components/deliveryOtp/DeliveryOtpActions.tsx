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

interface DeliveryOtpActionsProps {
  isOtpVerified: boolean;
  isCOD: boolean;
  isPaymentCollected: boolean;
  otpLength: number;
  isVerifyingOtp: boolean;
  isConfirmingDelivery: boolean;
  isUpdatingPayment: boolean;
  onVerifyOtp: () => void;
  onConfirmDelivery: () => void;
}

export default function DeliveryOtpActions({
  isOtpVerified,
  isCOD,
  isPaymentCollected,
  otpLength,
  isVerifyingOtp,
  isConfirmingDelivery,
  isUpdatingPayment,
  onVerifyOtp,
  onConfirmDelivery,
}: DeliveryOtpActionsProps) {
  const isPending = isVerifyingOtp || isConfirmingDelivery || isUpdatingPayment;

  // Complete delivery is only allowed if:
  // 1. For non-COD: OTP is verified OR valid OTP length is entered
  // 2. For COD: OTP must be verified AND COD payment MUST be marked as Paid
  const isCodBlocked = isCOD && (!isOtpVerified || !isPaymentCollected);
  const isConfirmDisabled = isPending || isCodBlocked || (!isOtpVerified && otpLength < 4);

  const getConfirmButtonText = () => {
    if (isConfirmingDelivery) return "Completing...";
    if (isCOD) {
      if (!isOtpVerified) return "Verify OTP First";
      if (!isPaymentCollected) return "Mark Paid to Complete";
      return "Complete Delivery";
    }
    return isOtpVerified ? "Complete Delivery" : "Verify & Complete";
  };

  return (
    <View style={styles.buttonRow}>
      {/* Step 1 / 2: Verify OTP Button */}
      {!isOtpVerified && (
        <TouchableOpacity
          style={[
            styles.verifyBtn,
            (otpLength < 4 || isPending) && styles.btnDisabled,
          ]}
          onPress={onVerifyOtp}
          disabled={otpLength < 4 || isPending}
          activeOpacity={0.8}
        >
          {isVerifyingOtp ? (
            <ActivityIndicator size="small" color="#111827" />
          ) : (
            <>
              <Ionicons name="scan-outline" size={16} color="#111827" />
              <Text style={styles.verifyBtnText}>Verify OTP</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {/* Step 3 / 4: Complete Delivery Button */}
      <TouchableOpacity
        style={[
          styles.confirmBtn,
          isConfirmDisabled && styles.btnDisabled,
          isCodBlocked && styles.confirmBtnBlocked,
        ]}
        onPress={onConfirmDelivery}
        disabled={isConfirmDisabled}
        activeOpacity={0.85}
      >
        {isConfirmingDelivery ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Ionicons
              name={
                isCodBlocked
                  ? "lock-closed"
                  : isOtpVerified
                  ? "checkmark-circle"
                  : "shield-checkmark"
              }
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.confirmBtnText}>{getConfirmButtonText()}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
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
  confirmBtnBlocked: {
    backgroundColor: "#9CA3AF",
  },
  confirmBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
