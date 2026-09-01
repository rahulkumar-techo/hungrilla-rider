import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { formatOrderId } from "../../rider.utils";

interface ActiveOrderHeroCardProps {
  orderId: string;
  itemCount: number;
  category?: string;
  riderEarning: number;
  isCOD: boolean;
}

export default function ActiveOrderHeroCard({
  orderId,
  itemCount,
  category = "Food",
  riderEarning,
  isCOD,
}: ActiveOrderHeroCardProps) {
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroLeft}>
        <Text style={styles.orderIdLabel}>ACTIVE ORDER</Text>
        <Text style={styles.orderIdText}>{formatOrderId(orderId)}</Text>

        <View style={styles.foodBadge}>
          <Text style={styles.foodBadgeText}>
            {itemCount || 1} Item(s) • {category || "Food"}
          </Text>
        </View>

        <View style={styles.earningRow}>
          <Text style={styles.earningLabel}>Trip Earning </Text>
          <Text style={styles.earningAmount}>₹{riderEarning}</Text>
          <View
            style={[
              styles.paymentBadge,
              isCOD ? styles.codBadge : styles.onlineBadge,
            ]}
          >
            <Text
              style={[
                styles.paymentBadgeText,
                isCOD ? styles.codBadgeText : styles.onlineBadgeText,
              ]}
            >
              {isCOD ? "COD" : "ONLINE"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.foodIllustrationCircle}>
        <Ionicons name="bicycle" size={36} color="#FFFFFF" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#10B981",
    borderRadius: 20,
    padding: 20,
    ...theme.shadow.sm,
  },
  heroLeft: {
    flex: 1,
  },
  orderIdLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#D1FAE5",
    letterSpacing: 0.6,
  },
  orderIdText: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  foodBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  foodBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#FFFFFF",
  },
  earningRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },
  earningLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#D1FAE5",
  },
  earningAmount: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codBadge: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadge: {
    backgroundColor: "#E0F2FE",
  },
  paymentBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  codBadgeText: {
    color: "#D97706",
  },
  onlineBadgeText: {
    color: "#0284C7",
  },
  foodIllustrationCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
});
