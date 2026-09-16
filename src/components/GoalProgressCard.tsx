import React, { useEffect } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { GoalTier } from "@/api/rider-api.type";

export interface GoalProgressCardProps {
  current?: number;
  target?: number;
  bonusAmount?: number;
  currentTierBonus?: number;
  progressPercentage?: number;
  isGoalAchieved?: boolean;
  allTiers?: GoalTier[];
  label?: string;
  unit?: string;
  expiresAt?: string;
  onPressTiers?: () => void;
}

const GoalProgressCard: React.FC<GoalProgressCardProps> = ({
  current = 0,
  target = 10,
  bonusAmount = 100,
  currentTierBonus = 0,
  progressPercentage,
  isGoalAchieved = false,
  allTiers = [],
  label = "Today's Target",
  unit = "Trips",
  onPressTiers,
}) => {
  const [animatedWidth] = React.useState(() => new Animated.Value(0));

  // Compute calculated progress ratio between 0 and 1
  const calculatedProgress =
    progressPercentage !== undefined
      ? Math.max(0, Math.min(1, progressPercentage / 100))
      : target > 0
      ? Math.max(0, Math.min(1, current / target))
      : 0;

  const percentDisplay =
    progressPercentage !== undefined
      ? Math.round(progressPercentage)
      : target > 0
      ? Math.round((current / target) * 100)
      : 0;

  const achieved = isGoalAchieved || (target > 0 && current >= target);
  const remaining = Math.max(0, target - current);

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: calculatedProgress,
      duration: 650,
      useNativeDriver: false,
    }).start();
  }, [calculatedProgress, animatedWidth]);

  const widthInterpolated = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <TouchableOpacity
      activeOpacity={onPressTiers ? 0.92 : 1}
      onPress={onPressTiers}
      style={styles.cardContainer}
    >
      <LinearGradient
        colors={["#00B894", "#008F72"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Decorative target rings, bottom-right */}
        <View style={styles.ringsWrapper} pointerEvents="none">
          <View style={[styles.ring, { width: 110, height: 110, borderRadius: 55 }]} />
          <View style={[styles.ring, { width: 75, height: 75, borderRadius: 37.5 }]} />
          <View style={[styles.ring, { width: 40, height: 40, borderRadius: 20 }]} />
        </View>

        {/* Top Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Ionicons name="trophy" size={16} color="#FEF08A" />
            <Text style={styles.title}>{label}</Text>
          </View>

          <View style={styles.headerRight}>
            {achieved ? (
              <View style={styles.achievedBadge}>
                <Ionicons name="checkmark-circle" size={13} color="#059669" />
                <Text style={styles.achievedBadgeText}>Achieved</Text>
              </View>
            ) : (
              <View style={styles.percentBadge}>
                <Text style={styles.percentBadgeText}>{percentDisplay}%</Text>
              </View>
            )}

            {onPressTiers && (
              <View style={styles.viewTiersBtn}>
                <Text style={styles.viewTiersText}>Tiers</Text>
                <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
              </View>
            )}
          </View>
        </View>

        {/* Big Counter Row */}
        <View style={styles.countRow}>
          <View style={styles.countLeft}>
            <Text style={styles.currentCount}>{current}</Text>
            <Text style={styles.targetCount}>
              {" "}
              / {target} {unit}
            </Text>
          </View>

          <View style={styles.bonusRight}>
            <Text style={styles.bonusTagLabel}>
              {currentTierBonus > 0 ? "Earned Bonus" : "Target Bonus"}
            </Text>
            <Text style={styles.bonusTagValue}>
              ₹{currentTierBonus > 0 ? currentTierBonus : bonusAmount}
            </Text>
          </View>
        </View>

        {/* Progress Track */}
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width: widthInterpolated }]} />
        </View>

        {/* Milestone Tier Preview Chips (if tiers available) */}
        {allTiers.length > 0 && (
          <View style={styles.tierChipsRow}>
            {allTiers.slice(0, 4).map((tier, idx) => {
              const tierReached = current >= tier.target;
              return (
                <View
                  key={`${tier.target}-${tier.bonus}`}
                  style={[
                    styles.tierChip,
                    tierReached && styles.tierChipReached,
                  ]}
                >
                  {tierReached ? (
                    <Ionicons name="checkmark-sharp" size={11} color="#059669" />
                  ) : (
                    <Text style={styles.tierChipTarget}>{tier.target}</Text>
                  )}
                  <Text
                    style={[
                      styles.tierChipBonus,
                      tierReached && styles.tierChipBonusReached,
                    ]}
                  >
                    ₹{tier.bonus}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Footer info text */}
        <View style={styles.footerRow}>
          <Ionicons
            name={achieved ? "sparkles" : "flash-outline"}
            size={13}
            color="rgba(255,255,255,0.95)"
          />
          <Text style={styles.bonusText}>
            {achieved
              ? `Goal complete! Bonus ₹${bonusAmount} unlocked today.`
              : remaining > 0
              ? `${remaining} more ${unit.toLowerCase()} needed for ₹${bonusAmount} bonus!`
              : `Bonus ₹${bonusAmount} unlocks at ${target} ${unit.toLowerCase()}!`}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 18,
    shadowColor: "#00B894",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 4,
  },
  card: {
    borderRadius: 18,
    padding: 18,
    overflow: "hidden",
  },
  ringsWrapper: {
    position: "absolute",
    right: -15,
    bottom: -15,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.15)",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  percentBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  percentBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  achievedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  achievedBadgeText: {
    color: "#059669",
    fontSize: 11,
    fontWeight: "700",
  },
  viewTiersBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  viewTiersText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    marginRight: 1,
  },
  countRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  countLeft: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  currentCount: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
    lineHeight: 34,
  },
  targetCount: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 3,
  },
  bonusRight: {
    alignItems: "flex-end",
  },
  bonusTagLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
    textTransform: "uppercase",
  },
  bonusTagValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FEF08A",
  },
  track: {
    width: "100%",
    height: 6,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 10,
  },
  fill: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
  },
  tierChipsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  tierChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingVertical: 4,
    borderRadius: 6,
  },
  tierChipReached: {
    backgroundColor: "#FFFFFF",
  },
  tierChipTarget: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 10,
    fontWeight: "700",
  },
  tierChipBonus: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 10,
    fontWeight: "600",
  },
  tierChipBonusReached: {
    color: "#059669",
    fontWeight: "700",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  bonusText: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },
});

export default GoalProgressCard;