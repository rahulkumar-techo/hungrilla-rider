import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export interface RiderStatsGridProps {
  todayEarnings?: number;
  completedCount?: number;
  unpaidAmount?: number;
}

/**
 * RiderStatsGrid
 *
 * 2-Column metrics grid displaying daily performance.
 * Deconstructed primitive props ensure React.memo matches shallowly.
 */
function RiderStatsGridComponent({
  todayEarnings = 0,
  completedCount = 0,
  unpaidAmount = 0,
}: RiderStatsGridProps) {
  return (
    <View style={styles.statsGrid}>
      {/* Today's Earning */}
      <View style={styles.statCard}>
        <View style={[styles.statIconBadge, { backgroundColor: "#DCFCE7" }]}>
          <Ionicons name="cash-outline" size={18} color="#16A34A" />
        </View>
        <Text style={styles.statHeading}>TODAY</Text>
        <Text style={styles.statValue}>₹{todayEarnings}</Text>
        <Text style={styles.statSub}>Unpaid ₹{unpaidAmount}</Text>
      </View>

      {/* Completed Deliveries */}
      <View style={styles.statCard}>
        <View style={[styles.statIconBadge, { backgroundColor: "#EDE9FE" }]}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#7C3AED" />
        </View>
        <Text style={styles.statHeading}>COMPLETED</Text>
        <Text style={styles.statValue}>{completedCount}</Text>
        <Text style={styles.statSub}>Deliveries</Text>
      </View>
    </View>
  );
}

export const RiderStatsGrid = React.memo(RiderStatsGridComponent);
export default RiderStatsGrid;

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    gap: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  statIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statHeading: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#6B7280",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 22,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginTop: 2,
  },
  statSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#9CA3AF",
    marginTop: 4,
  },
});
