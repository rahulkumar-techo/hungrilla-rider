import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { RecentEarningItem, Trip } from "@/api/rider-api.type";
import { formatDate, formatOrderId } from "./earnings.utils";

// Date Header Divider
interface TripDateHeaderProps {
  label: string;
  total: number;
}

export const TripDateHeader = React.memo(function TripDateHeader({
  label,
  total,
}: TripDateHeaderProps) {
  const isToday = label === "Today";

  return (
    <View style={styles.dateDividerRow}>
      <View style={styles.dateBadge}>
        <Ionicons
          name={
            isToday
              ? "today-outline"
              : label === "Yesterday"
              ? "time-outline"
              : "calendar-outline"
          }
          size={13}
          color={isToday ? theme.colors.primary[600] : theme.colors.text.secondary}
        />
        <Text
          style={[
            styles.dateBadgeText,
            isToday && styles.dateBadgeTextToday,
          ]}
        >
          {label}
        </Text>
      </View>
      <Text style={styles.dateGroupTotal}>+₹{total}</Text>
    </View>
  );
});

// Single Trip Item Row
interface EarningsTripRowProps {
  trip: Trip | RecentEarningItem;
  isFirst: boolean;
  isLast: boolean;
}

function EarningsTripRow({ trip, isFirst, isLast }: EarningsTripRowProps) {
  const isSettled = trip.status === "settled";

  return (
    <View
      style={[
        styles.itemCardRow,
        isFirst && styles.itemCardTop,
        isLast && styles.itemCardBottom,
        isFirst && isLast && styles.itemCardSingle,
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
          <View style={styles.tripMetaRow}>
            <View
              style={[
                styles.statusBadge,
                isSettled ? styles.statusSettled : styles.statusPending,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  isSettled ? styles.statusSettledText : styles.statusPendingText,
                ]}
              >
                {(trip.status || "pending").toUpperCase()}
              </Text>
            </View>
            <Text style={styles.timeMetaText}>• {formatDate(trip.createdAt)}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.earningAmountText}>+₹{trip.amount ?? 0}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dateDividerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    marginTop: 10,
    marginBottom: 8,
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dateBadgeText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.secondary,
  },
  dateBadgeTextToday: {
    color: theme.colors.primary[600],
  },
  dateGroupTotal: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  itemCardRow: {
    backgroundColor: theme.colors.surface.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border.light,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemCardTop: {
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderTopWidth: 1,
  },
  itemCardBottom: {
    borderBottomLeftRadius: theme.radius.lg,
    borderBottomRightRadius: theme.radius.lg,
    borderBottomWidth: 1,
    marginBottom: 6,
    ...theme.shadow.sm,
  },
  itemCardSingle: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    marginBottom: 6,
    ...theme.shadow.sm,
  },
  tripLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  tripIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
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
  tripMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  statusSettled: {
    backgroundColor: "#DCFCE7",
  },
  statusPending: {
    backgroundColor: "#FEF3C7",
  },
  statusBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  statusSettledText: {
    color: "#166534",
  },
  statusPendingText: {
    color: "#B45309",
  },
  timeMetaText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
  earningAmountText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
});

export default React.memo(EarningsTripRow);
