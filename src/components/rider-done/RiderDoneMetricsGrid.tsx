import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface RiderDoneMetricsGridProps {
  totalLifetimeEarnings: number;
  totalCompletedTrips: number;
  isLoading?: boolean;
}

function RiderDoneMetricsGrid({
  totalLifetimeEarnings,
  totalCompletedTrips,
  isLoading = false,
}: RiderDoneMetricsGridProps) {
  return (
    <View style={styles.statsGrid}>
      <View style={styles.statCard}>
        <View style={[styles.statIconBadge, { backgroundColor: "#DCFCE7" }]}>
          <Ionicons name="wallet-outline" size={18} color="#16A34A" />
        </View>
        <Text style={styles.statHeading}>TOTAL EARNED</Text>
        <Text style={styles.statValue}>
          {isLoading ? "..." : `₹${totalLifetimeEarnings}`}
        </Text>
        <Text style={styles.statSub}>Lifetime earnings</Text>
      </View>

      <View style={styles.statCard}>
        <View style={[styles.statIconBadge, { backgroundColor: "#EDE9FE" }]}>
          <Ionicons
            name="checkmark-done-circle-outline"
            size={18}
            color="#7C3AED"
          />
        </View>
        <Text style={styles.statHeading}>TOTAL DELIVERIES</Text>
        <Text style={styles.statValue}>
          {isLoading ? "..." : totalCompletedTrips}
        </Text>
        <Text style={styles.statSub}>Completed trips</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  statIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statHeading: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.secondary,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 20,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  statSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 2,
  },
});

export default React.memo(RiderDoneMetricsGrid);
