import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { RecentEarningItem, Trip } from "@/api/rider-api.type";

const formatOrderId = (orderId?: string) => {
  if (!orderId) return "#N/A";
  const parts = orderId.split("-");
  const suffix = parts[parts.length - 1];
  const middle = parts[parts.length - 2] ?? "";
  return `#${middle.slice(-4)}-${suffix}`;
};

const formatTimeOnly = (isoDate?: string | null) => {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

// Section Header
interface TodayTripsHeaderProps {
  count: number;
}

export const TodayTripsHeader = React.memo(function TodayTripsHeader({
  count,
}: TodayTripsHeaderProps) {
  return (
    <View style={styles.sectionHeaderRow}>
      <Text style={styles.sectionTitle}>Today&apos;s Deliveries</Text>
      {count > 0 && (
        <Text style={styles.sectionBadge}>{count} Trips</Text>
      )}
    </View>
  );
});

// Single Trip Row
interface ProfileTodayTripRowProps {
  trip: Trip | RecentEarningItem;
  isFirst: boolean;
  isLast: boolean;
}

function ProfileTodayTripRow({
  trip,
  isFirst,
  isLast,
}: ProfileTodayTripRowProps) {
  const isSettled = trip.status === "settled";

  return (
    <View
      style={[
        styles.tripCardRow,
        isFirst && styles.tripCardTop,
        isLast && styles.tripCardBottom,
        isFirst && isLast && styles.tripCardSingle,
      ]}
    >
      <View style={styles.tripLeft}>
        <View
          style={[
            styles.tripIconBox,
            isSettled ? styles.settledIconBox : styles.pendingIconBox,
          ]}
        >
          <Ionicons
            name={isSettled ? "checkmark-circle" : "time-outline"}
            size={16}
            color={isSettled ? theme.colors.success[600] : theme.colors.warning[500]}
          />
        </View>
        <View style={styles.tripInfoCol}>
          <Text style={styles.orderIdText}>{formatOrderId(trip.orderId)}</Text>
          <Text style={styles.tripTimeText}>
            {(trip.status || "pending").toUpperCase()} • {formatTimeOnly(trip.createdAt)}
          </Text>
        </View>
      </View>
      <Text style={styles.tripAmountText}>+₹{trip.amount ?? 0}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.layout.screenPadding,
    marginTop: 18,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: 11,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionBadge: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.primary[600],
  },
  tripCardRow: {
    backgroundColor: theme.colors.surface.primary,
    marginHorizontal: theme.layout.screenPadding,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border.light,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tripCardTop: {
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderTopWidth: 1,
  },
  tripCardBottom: {
    borderBottomLeftRadius: theme.radius.lg,
    borderBottomRightRadius: theme.radius.lg,
    borderBottomWidth: 1,
    ...theme.shadow.sm,
  },
  tripCardSingle: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    ...theme.shadow.sm,
  },
  tripLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  tripIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  settledIconBox: {
    backgroundColor: "#DCFCE7",
  },
  pendingIconBox: {
    backgroundColor: "#FEF3C7",
  },
  tripInfoCol: {
    flex: 1,
  },
  orderIdText: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  tripTimeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 1,
  },
  tripAmountText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
});

export default React.memo(ProfileTodayTripRow);
