import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { formatDate, formatTime } from "@/rider.utils";

interface DeliveredSheetAuditProps {
  deliveredAt?: string | null;
  deliveryVerificationCode?: string | null;
  deliveryPartnerName?: string | null;
}

export default function DeliveredSheetAudit({
  deliveredAt,
  deliveryVerificationCode,
  deliveryPartnerName,
}: DeliveredSheetAuditProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Ionicons name="time-outline" size={20} color={theme.colors.primary[500]} />
        <Text style={styles.sectionHeading}>Delivery Audit & Timings</Text>
      </View>

      <View style={styles.auditRow}>
        <Text style={styles.auditLabel}>Delivered At</Text>
        <Text style={styles.auditValue}>
          {formatDate(deliveredAt)} at {formatTime(deliveredAt)}
        </Text>
      </View>

      {deliveryVerificationCode ? (
        <View style={styles.auditRow}>
          <Text style={styles.auditLabel}>Delivery Verification (OTP)</Text>
          <View style={styles.otpPill}>
            <Text style={styles.otpText}>{deliveryVerificationCode}</Text>
          </View>
        </View>
      ) : null}

      {deliveryPartnerName ? (
        <View style={styles.auditRow}>
          <Text style={styles.auditLabel}>Delivered By</Text>
          <Text style={styles.auditValue}>{deliveryPartnerName}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 10,
  },
  sectionHeading: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  auditRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  auditLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  auditValue: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },
  otpPill: {
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  otpText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#6D28D9",
  },
});
