import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface EarningsHeroCardProps {
  netEarnings: number;
  todayEarnings: number;
  weeklyEarnings: number;
  cashInHand: number;
  maxCodLimit: number;
}

function EarningsHeroCard({
  netEarnings,
  todayEarnings,
  weeklyEarnings,
  cashInHand,
  maxCodLimit,
}: EarningsHeroCardProps) {
  const isCodExceeded = cashInHand > maxCodLimit;

  return (
    <View style={styles.heroCard}>
      <View style={styles.heroTop}>
        <View>
          <Text style={styles.heroSubLabel}>TOTAL LIFETIME EARNINGS</Text>
          <Text style={styles.heroAmount}>₹{netEarnings}</Text>
        </View>
        <View style={styles.trophyCircle}>
          <Ionicons name="wallet" size={28} color="#059669" />
        </View>
      </View>

      <View style={styles.heroStatsRow}>
        <View style={styles.heroStatItem}>
          <Text style={styles.heroStatLabel}>Today</Text>
          <Text style={styles.heroStatVal}>₹{todayEarnings}</Text>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroStatItem}>
          <Text style={styles.heroStatLabel}>This Week</Text>
          <Text style={styles.heroStatVal}>₹{weeklyEarnings}</Text>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroStatItem}>
          <Text style={styles.heroStatLabel}>Cash In Hand</Text>
          <Text
            style={[
              styles.heroStatVal,
              isCodExceeded && styles.heroStatAlert,
            ]}
          >
            ₹{cashInHand}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: "#059669",
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
    ...theme.shadow.sm,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroSubLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#A7F3D0",
    letterSpacing: 0.6,
  },
  heroAmount: {
    fontSize: 30,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  trophyCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroStatsRow: {
    flexDirection: "row",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  heroStatItem: {
    flex: 1,
  },
  heroStatLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#D1FAE5",
  },
  heroStatVal: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  heroStatAlert: {
    color: "#FEE2E2",
  },
  heroDivider: {
    width: 1,
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    marginHorizontal: 8,
  },
});

export default React.memo(EarningsHeroCard);
