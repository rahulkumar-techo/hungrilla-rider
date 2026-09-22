import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface RiderDoneEarningsHeroProps {
  todayEarnings: number;
  completedToday: number;
  weekEarnings: number;
  unpaidEarnings: number;
  isLoading?: boolean;
}

function RiderDoneEarningsHero({
  todayEarnings,
  completedToday,
  weekEarnings,
  unpaidEarnings,
  isLoading = false,
}: RiderDoneEarningsHeroProps) {
  return (
    <View style={styles.earningsHeroCard}>
      <View style={styles.heroTop}>
        <View>
          <Text style={styles.heroLabel}>TODAY&apos;S EARNINGS</Text>
          {isLoading ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
              style={{ marginTop: 6 }}
            />
          ) : (
            <Text style={styles.heroAmount}>₹{todayEarnings}</Text>
          )}
        </View>

        {/* Trophy Icon Badge */}
        <View style={styles.trophyCircle}>
          <Ionicons name="trophy" size={32} color="#FBBF24" />
        </View>
      </View>

      {/* Sub Stats Row inside Hero Card */}
      <View style={styles.heroStatsRow}>
        <View style={styles.subStat}>
          <Text style={styles.subStatLabel}>Today&apos;s Trips</Text>
          <Text style={styles.subStatValue}>
            {isLoading ? "..." : completedToday}
          </Text>
        </View>

        <View style={styles.verticalDivider} />

        <View style={styles.subStat}>
          <Text style={styles.subStatLabel}>This Week</Text>
          <Text style={styles.subStatValue}>
            {isLoading ? "..." : `₹${weekEarnings}`}
          </Text>
        </View>

        <View style={styles.verticalDivider} />

        <View style={styles.subStat}>
          <Text style={styles.subStatLabel}>Unpaid Payout</Text>
          <Text style={styles.subStatValue}>
            {isLoading ? "..." : `₹${unpaidEarnings}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  earningsHeroCard: {
    backgroundColor: "#10B981",
    borderRadius: 22,
    padding: 20,
    ...theme.shadow.sm,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#D1FAE5",
    letterSpacing: 0.6,
  },
  heroAmount: {
    fontSize: 30,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  trophyCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroStatsRow: {
    flexDirection: "row",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  subStat: {
    flex: 1,
  },
  subStatLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#D1FAE5",
  },
  subStatValue: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  verticalDivider: {
    width: 1,
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    marginHorizontal: 10,
  },
});

export default React.memo(RiderDoneEarningsHero);
