import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { GoalTier } from "@/api/rider-api.type";
import { theme } from "@/themes";

export interface GoalTierItemProps {
  tier: GoalTier;
  index: number;
  completedTrips: number;
  isReached: boolean;
  isNext: boolean;
}

export default function GoalTierItem({
  tier,
  index,
  completedTrips,
  isReached,
  isNext,
}: GoalTierItemProps) {
  const progress = Math.min(1, completedTrips / tier.target);

  return (
    <View
      style={[
        styles.tierCard,
        isReached && styles.tierCardReached,
        isNext && styles.tierCardNext,
      ]}
    >
      <View style={styles.tierHeaderRow}>
        <View style={styles.tierTargetCol}>
          <View style={styles.tierBadgeRow}>
            <View
              style={[
                styles.tierNumberBadge,
                isReached && styles.tierNumberBadgeReached,
                isNext && styles.tierNumberBadgeNext,
              ]}
            >
              <Text
                style={[
                  styles.tierNumberText,
                  isReached && styles.tierNumberTextReached,
                  isNext && styles.tierNumberTextNext,
                ]}
              >
                Tier {index + 1}
              </Text>
            </View>
            {isReached && (
              <View style={styles.reachedBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#059669" />
                <Text style={styles.reachedBadgeText}>Achieved</Text>
              </View>
            )}
            {isNext && (
              <View style={styles.nextBadge}>
                <Ionicons name="flame" size={14} color="#EA580C" />
                <Text style={styles.nextBadgeText}>In Progress</Text>
              </View>
            )}
          </View>
          <Text style={styles.tierTargetText}>
            {tier.target} Completed Deliveries
          </Text>
        </View>

        <View style={styles.tierBonusCol}>
          <Text style={styles.tierBonusLabel}>Cash Bonus</Text>
          <Text
            style={[
              styles.tierBonusAmount,
              isReached && styles.tierBonusAmountReached,
            ]}
          >
            +₹{tier.bonus}
          </Text>
        </View>
      </View>

      {/* Mini Progress Track */}
      <View style={styles.tierTrack}>
        <View
          style={[
            styles.tierTrackFill,
            { width: `${progress * 100}%` },
            isReached && { backgroundColor: "#10B981" },
            isNext && { backgroundColor: "#FF6B00" },
          ]}
        />
      </View>

      <View style={styles.tierFooterRow}>
        <Text style={styles.tierProgressText}>
          {Math.min(completedTrips, tier.target)} / {tier.target} completed
        </Text>
        <Text style={styles.tierPercentText}>
          {Math.round(progress * 100)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tierCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 14,
    marginBottom: 10,
  },
  tierCardReached: {
    backgroundColor: "#F0FDF4",
    borderColor: "#86EFAC",
  },
  tierCardNext: {
    backgroundColor: "#FFF8F2",
    borderColor: "#FDBA74",
  },
  tierHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  tierTargetCol: {
    flex: 1,
    marginRight: 8,
  },
  tierBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  tierNumberBadge: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tierNumberBadgeReached: {
    backgroundColor: "#DCFCE7",
  },
  tierNumberBadgeNext: {
    backgroundColor: "#FFEDD5",
  },
  tierNumberText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#4B5563",
  },
  tierNumberTextReached: {
    color: "#166534",
  },
  tierNumberTextNext: {
    color: "#C2410C",
  },
  reachedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  reachedBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#166534",
  },
  nextBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FFEDD5",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  nextBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#C2410C",
  },
  tierTargetText: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: "#1F2937",
    marginTop: 2,
  },
  tierBonusCol: {
    alignItems: "flex-end",
  },
  tierBonusLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
  },
  tierBonusAmount: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginTop: 2,
  },
  tierBonusAmountReached: {
    color: "#059669",
  },
  tierTrack: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  tierTrackFill: {
    height: "100%",
    backgroundColor: "#9CA3AF",
    borderRadius: 3,
  },
  tierFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tierProgressText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
  },
  tierPercentText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#374151",
  },
});
