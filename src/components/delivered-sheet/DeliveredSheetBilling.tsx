import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface DeliveredSheetBillingProps {
  subtotal: number;
  deliveryCharge: number;
  discountAmount?: number;
  couponCode?: string | null;
  totalAmount: number;
}

export default function DeliveredSheetBilling({
  subtotal,
  deliveryCharge,
  discountAmount = 0,
  couponCode,
  totalAmount,
}: DeliveredSheetBillingProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Ionicons name="receipt-outline" size={20} color={theme.colors.primary[500]} />
        <Text style={styles.sectionHeading}>Bill Breakdown</Text>
      </View>

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>Item Subtotal</Text>
        <Text style={styles.billValue}>₹{subtotal}</Text>
      </View>

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>Delivery Charge</Text>
        <Text style={styles.billValue}>₹{deliveryCharge}</Text>
      </View>

      {discountAmount > 0 ? (
        <View style={styles.billRow}>
          <Text style={[styles.billLabel, { color: theme.colors.success[600] }]}>
            Coupon Discount ({couponCode || "PROMO"})
          </Text>
          <Text style={[styles.billValue, { color: theme.colors.success[600] }]}>
            -₹{discountAmount}
          </Text>
        </View>
      ) : null}

      <View style={styles.billDivider} />

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Customer Bill</Text>
        <Text style={styles.totalValue}>₹{totalAmount}</Text>
      </View>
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
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  billLabel: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  billValue: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },
  billDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
});
