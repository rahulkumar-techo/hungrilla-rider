import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface DeliveredSheetHeroProps {
  riderEarning: number;
  isCOD: boolean;
}

export default function DeliveredSheetHero({
  riderEarning,
  isCOD,
}: DeliveredSheetHeroProps) {
  return (
    <View style={styles.earningHeroBox}>
      <View style={styles.earningHeroLeft}>
        <Text style={styles.earningHeroLabel}>Rider Earning for this Trip</Text>
        <Text style={styles.earningHeroAmount}>+₹{riderEarning}</Text>
      </View>
      <View style={styles.statusBadgeGroup}>
        {/* Delivery Status Badge */}
        <View style={styles.deliveredBadge}>
          <Ionicons name="checkmark-circle" size={14} color={theme.colors.success[600]} />
          <Text style={styles.deliveredBadgeText}>Delivered</Text>
        </View>

        {/* Payment Mode Badge (COD vs Online) */}
        <View style={[styles.payMethodBadge, isCOD ? styles.codBadgeBg : styles.onlineBadgeBg]}>
          <Text style={[styles.payMethodText, isCOD ? styles.codText : styles.onlineText]}>
            {isCOD ? "COD" : "ONLINE PAID"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  earningHeroBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    ...theme.shadow.sm,
  },
  earningHeroLeft: {
    gap: 2,
  },
  earningHeroLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  earningHeroAmount: {
    fontSize: 26,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  statusBadgeGroup: {
    alignItems: "flex-end",
    gap: 6,
  },
  deliveredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.success[100],
  },
  deliveredBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.success[600],
  },
  payMethodBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  codBadgeBg: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadgeBg: {
    backgroundColor: "#E0F2FE",
  },
  payMethodText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
  },
  codText: {
    color: "#D97706",
  },
  onlineText: {
    color: "#0284C7",
  },
});
