import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface OtpHeaderProps {
  isOtpVerified: boolean;
  isCOD: boolean;
  isPaymentCollected: boolean;
}

export default function OtpHeader({
  isOtpVerified,
  isCOD,
  isPaymentCollected,
}: OtpHeaderProps) {
  const getSubtitle = () => {
    if (!isOtpVerified) {
      return "Ask the customer for their delivery verification OTP code.";
    }
    if (isCOD && !isPaymentCollected) {
      return "OTP verified! Please collect cash from the customer and mark as Paid.";
    }
    return "OTP verified! Hand over the package and complete delivery.";
  };

  return (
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
        <Text style={styles.subtitle}>{getSubtitle()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
