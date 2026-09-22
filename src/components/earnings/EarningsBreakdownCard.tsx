import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { EarningsBreakdown, RiderEarningsData } from "@/api/rider-api.type";

interface EarningsBreakdownCardProps {
  earnings?: RiderEarningsData;
  breakdown?: EarningsBreakdown;
}

function EarningsBreakdownCard({
  earnings,
  breakdown,
}: EarningsBreakdownCardProps) {
  const penalties = breakdown?.penalties ?? earnings?.totalPenalties ?? 0;

  return (
    <View style={styles.breakdownCard}>
      {/* Top Quick Metrics */}
      <View style={styles.breakdownMetricsRow}>
        <View style={styles.breakdownMetricBox}>
          <Text style={styles.metricBoxLabel}>Total Trips</Text>
          <Text style={styles.metricBoxVal}>{earnings?.totalTrips ?? 0}</Text>
        </View>
        <View style={styles.breakdownMetricBox}>
          <Text style={styles.metricBoxLabel}>Today</Text>
          <Text style={styles.metricBoxVal}>{earnings?.totalTripsToday ?? 0}</Text>
        </View>
        <View style={styles.breakdownMetricBox}>
          <Text style={styles.metricBoxLabel}>Online</Text>
          <Text style={styles.metricBoxVal}>{earnings?.totalHoursOnline ?? 0}h</Text>
        </View>
      </View>

      {/* Breakdown Line Items */}
      <View style={styles.breakdownList}>
        <View style={styles.breakdownLine}>
          <View style={styles.lineLeft}>
            <Ionicons name="bicycle-outline" size={16} color="#4B5563" />
            <Text style={styles.lineLabel}>Base Delivery Pay</Text>
          </View>
          <Text style={styles.lineValue}>₹{breakdown?.basePay ?? 0}</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.breakdownLine}>
          <View style={styles.lineLeft}>
            <Ionicons name="navigate-outline" size={16} color="#4B5563" />
            <Text style={styles.lineLabel}>Distance Incentive</Text>
          </View>
          <Text style={styles.lineValue}>₹{breakdown?.distanceIncentive ?? 0}</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.breakdownLine}>
          <View style={styles.lineLeft}>
            <Ionicons name="heart-outline" size={16} color="#EC4899" />
            <Text style={styles.lineLabel}>Customer Tips</Text>
          </View>
          <Text style={styles.lineValue}>₹{breakdown?.customerTips ?? 0}</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.breakdownLine}>
          <View style={styles.lineLeft}>
            <Ionicons name="sparkles-outline" size={16} color="#F59E0B" />
            <Text style={styles.lineLabel}>Milestone Bonuses</Text>
          </View>
          <Text style={[styles.lineValue, { color: "#059669" }]}>
            +₹{breakdown?.bonuses ?? 0}
          </Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.breakdownLine}>
          <View style={styles.lineLeft}>
            <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
            <Text style={styles.lineLabel}>Penalties / Deductions</Text>
          </View>
          <Text style={[styles.lineValue, { color: "#EF4444" }]}>
            -₹{penalties}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  breakdownCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    padding: 16,
    ...theme.shadow.sm,
  },
  breakdownMetricsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  breakdownMetricBox: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  metricBoxLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  metricBoxVal: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  breakdownList: {
    gap: 12,
  },
  breakdownLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lineLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lineLabel: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },
  lineValue: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
});

export default React.memo(EarningsBreakdownCard);
