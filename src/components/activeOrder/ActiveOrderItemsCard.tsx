import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveryOrderItem } from "../../api/rider-api.type";

interface ActiveOrderItemsCardProps {
  items?: DeliveryOrderItem[];
  totalAmount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
}

/**
 * ActiveOrderItemsCard
 *
 * Displays ordered food items, total bill amount, and payment method indicator.
 * (Payment actions are exclusively handled in the Handover Verification step after OTP validation).
 */
export default function ActiveOrderItemsCard({
  items,
  totalAmount = 0,
  paymentMethod = "cod",
  paymentStatus = "pending",
}: ActiveOrderItemsCardProps) {
  const isCOD = paymentMethod.toLowerCase() === "cod";
  const isPaid = paymentStatus.toLowerCase() === "paid";

  return (
    <View style={styles.itemsCard}>
      {/* Header */}
      <View style={styles.itemsHeader}>
        <Text style={styles.itemsHeaderTitle}>Order Items</Text>
        <Text style={styles.itemsTotalText}>
          Bill:{" "}
          <Text style={{ color: theme.colors.text.primary }}>
            ₹{totalAmount}
          </Text>
        </Text>
      </View>

      {/* Items List */}
      {items?.map((item: DeliveryOrderItem, idx: number) => {
        const isVeg = item.vegOrNonVeg === "Veg";
        const dotColor = isVeg ? "#16A34A" : "#DC2626";

        return (
          <View key={item.id || idx}>
            <View style={styles.itemRow}>
              <View style={[styles.vegDotBox, { borderColor: dotColor }]}>
                <View
                  style={[styles.vegDot, { backgroundColor: dotColor }]}
                />
              </View>

              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>
                  {item.name} <Text style={styles.itemQty}>× {item.quantity}</Text>
                </Text>
                {item.description ? (
                  <Text style={styles.itemDesc} numberOfLines={1}>
                    {item.description}
                  </Text>
                ) : null}
              </View>

              <Text style={styles.itemPrice}>
                ₹{item.price * item.quantity}
              </Text>
            </View>

            {idx < (items?.length ?? 1) - 1 && (
              <View style={styles.subDivider} />
            )}
          </View>
        );
      })}

      {/* Payment Method / Status Info Banner */}
      {isCOD ? (
        <View style={[styles.paymentBanner, isPaid && styles.paymentBannerPaid]}>
          <Ionicons
            name={isPaid ? "checkmark-circle" : "cash-outline"}
            size={18}
            color={isPaid ? "#059669" : "#D97706"}
          />
          <View style={styles.paymentBannerTextCol}>
            <Text
              style={[
                styles.paymentBannerTitle,
                isPaid && styles.paymentBannerTitlePaid,
              ]}
            >
              {isPaid ? "Cash Collected (Paid)" : "Cash On Delivery (COD)"}
            </Text>
            <Text
              style={[
                styles.paymentBannerSub,
                isPaid && styles.paymentBannerSubPaid,
              ]}
            >
              {isPaid
                ? `₹${totalAmount} recorded as received`
                : `Collect ₹${totalAmount} cash upon OTP verification`}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.onlinePaidBanner}>
          <Ionicons name="card-outline" size={16} color="#0284C7" />
          <Text style={styles.onlinePaidText}>
            Prepaid Online · ₹{totalAmount} (No cash collection needed)
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  itemsCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 10,
  },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingBottom: 8,
  },
  itemsHeaderTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemsTotalText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  vegDotBox: {
    width: 12,
    height: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 2,
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  itemDetails: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  itemQty: {
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  itemDesc: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
  itemPrice: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  subDivider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: 4,
  },

  // COD Payment Info Banner
  paymentBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FDE68A",
    marginTop: 6,
    gap: 8,
  },
  paymentBannerPaid: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  paymentBannerTextCol: {
    flex: 1,
    gap: 1,
  },
  paymentBannerTitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
  },
  paymentBannerTitlePaid: {
    color: "#065F46",
  },
  paymentBannerSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#B45309",
  },
  paymentBannerSubPaid: {
    color: "#047857",
  },

  // Online Paid Banner
  onlinePaidBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0F9FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0F2FE",
    marginTop: 6,
  },
  onlinePaidText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#0369A1",
  },
});
