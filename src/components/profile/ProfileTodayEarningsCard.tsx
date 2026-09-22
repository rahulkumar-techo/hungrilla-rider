import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface ProfileTodayEarningsCardProps {
  todayEarnings: number;
  tripsToday: number;
  isLoading?: boolean;
}

function ProfileTodayEarningsCard({
  todayEarnings,
  tripsToday,
  isLoading = false,
}: ProfileTodayEarningsCardProps) {
  const avgPerTrip = tripsToday > 0 ? Math.round(todayEarnings / tripsToday) : 0;

  return (
    <View style={styles.todayCard}>
      <View style={styles.todayCardTop}>
        <View>
          <Text style={styles.todayLabel}>TODAY&apos;S EARNINGS</Text>
          {isLoading ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
              style={{ marginTop: 4, alignSelf: "flex-start" }}
            />
          ) : (
            <Text style={styles.todayAmount}>₹{todayEarnings}</Text>
          )}
        </View>
        <View style={styles.todayIconCircle}>
          <Ionicons name="sparkles" size={24} color="#FBBF24" />
        </View>
      </View>

      <View style={styles.todayStatsRow}>
        <View style={styles.subStatCol}>
          <Text style={styles.subStatLabel}>Trips Completed</Text>
          <Text style={styles.subStatValue}>{tripsToday}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.subStatCol}>
          <Text style={styles.subStatLabel}>Avg / Trip</Text>
          <Text style={styles.subStatValue}>₹{avgPerTrip}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  todayCard: {
    backgroundColor: "#10B981",
    marginHorizontal: theme.layout.screenPadding,
    marginTop: 8,
    borderRadius: 20,
    padding: 18,
    ...theme.shadow.sm,
  },
  todayCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  todayLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#D1FAE5",
    letterSpacing: 0.6,
  },
  todayAmount: {
    fontSize: 28,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  todayIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  todayStatsRow: {
    flexDirection: "row",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },
  subStatCol: {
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
  statDivider: {
    width: 1,
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    marginHorizontal: 12,
  },
});

export default React.memo(ProfileTodayEarningsCard);
