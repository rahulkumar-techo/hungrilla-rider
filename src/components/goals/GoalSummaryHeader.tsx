import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "@/themes";

export interface GoalSummaryHeaderProps {
  completedTrips: number;
  currentTierBonus: number;
  nextTierBonus: number;
  nextTierTarget: number;
}

export default function GoalSummaryHeader({
  completedTrips,
  currentTierBonus,
  nextTierBonus,
  nextTierTarget,
}: GoalSummaryHeaderProps) {
  const tripsNeeded = nextTierTarget - completedTrips;

  return (
    <LinearGradient
      colors={["#00B894", "#008F72"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.summaryCard}
    >
      <View style={styles.summaryRow}>
        <View style={styles.summaryCol}>
          <Text style={styles.summaryLabel}>TRIPS TODAY</Text>
          <Text style={styles.summaryValue}>{completedTrips}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCol}>
          <Text style={styles.summaryLabel}>BONUS EARNED</Text>
          <Text style={styles.summaryValue}>₹{currentTierBonus}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCol}>
          <Text style={styles.summaryLabel}>NEXT BONUS</Text>
          <Text style={styles.summaryValue}>₹{nextTierBonus}</Text>
        </View>
      </View>

      {tripsNeeded > 0 && (
        <View style={styles.summaryFooterBadge}>
          <Ionicons name="sparkles" size={14} color="#FEF08A" />
          <Text style={styles.summaryFooterText}>
            {tripsNeeded} more trip{tripsNeeded > 1 ? "s" : ""} to unlock next ₹{nextTierBonus} bonus!
          </Text>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    overflow: "hidden",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryCol: {
    flex: 1,
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  summaryLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "rgba(255, 255, 255, 0.8)",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  summaryFooterBadge: {
    marginTop: 12,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  summaryFooterText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
  },
});
