import React, { useMemo } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../../api/rider-api.type";
import RiderDoneOrderRow from "./RiderDoneOrderRow";

interface RiderDoneOrdersListProps {
  orders: DeliveredOrder[];
  isLoading?: boolean;
  refreshing?: boolean;
  error?: Error | null;
  onRetry: () => void;
  onOrderPress: (order: DeliveredOrder) => void;
}

interface DateGroupedOrders {
  title: string;
  totalEarnings: number;
  orders: DeliveredOrder[];
}

/**
 * Returns a human-friendly date group label: "Today", "Yesterday", "Tomorrow", or formatted date.
 */
function getDateGroupLabel(isoString?: string | null): string {
  if (!isoString) return "Recent Deliveries";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "Recent Deliveries";

  const now = new Date();
  const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === -1) return "Yesterday";
  if (diffDays === 1) return "Tomorrow";

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RiderDoneOrdersList({
  orders,
  isLoading = false,
  refreshing = false,
  error = null,
  onRetry,
  onOrderPress,
}: RiderDoneOrdersListProps) {
  // Group orders by createdAt / delivery date with computed earnings
  const groupedOrders: DateGroupedOrders[] = useMemo(() => {
    if (!orders || orders.length === 0) return [];

    const map = new Map<string, { totalEarnings: number; orders: DeliveredOrder[] }>();

    orders.forEach((order) => {
      const dateKey = getDateGroupLabel(
        order.createdAt || order.deliveryVerificationVerifiedAt || order.updatedAt
      );
      const earning = order.riderFee ?? order.deliveryCharge ?? 0;

      if (!map.has(dateKey)) {
        map.set(dateKey, { totalEarnings: 0, orders: [] });
      }
      const entry = map.get(dateKey)!;
      entry.totalEarnings += earning;
      entry.orders.push(order);
    });

    return Array.from(map.entries()).map(([title, val]) => ({
      title,
      totalEarnings: val.totalEarnings,
      orders: val.orders,
    }));
  }, [orders]);

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Delivered Orders</Text>
        {orders.length > 0 && (
          <Text style={styles.sectionBadge}>
            {orders.length} Completed
          </Text>
        )}
      </View>

      {/* Loading & Error States */}
      {isLoading && !refreshing ? (
        <View style={styles.centeredCard}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading delivered orders...</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredCard}>
          <Ionicons
            name="alert-circle-outline"
            size={32}
            color={theme.colors.danger[500]}
          />
          <Text style={styles.errorTitle}>Failed to load deliveries</Text>
          <Text style={styles.errorSubtitle}>
            {error.message || "Please check your network connection"}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.centeredCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons
              name="checkmark-done-circle-outline"
              size={36}
              color={theme.colors.text.disabled}
            />
          </View>
          <Text style={styles.emptyTitle}>No deliveries completed yet</Text>
          <Text style={styles.emptySubtitle}>
            Orders you deliver will show up here grouped by date with payout details.
          </Text>
        </View>
      ) : (
        <View style={styles.groupedListContainer}>
          {groupedOrders.map((group) => (
            <View key={group.title} style={styles.groupSection}>
              {/* Date Group Divider / Header */}
              <View style={styles.dateDividerRow}>
                <View style={styles.dateBadge}>
                  <Ionicons
                    name={
                      group.title === "Today"
                        ? "today-outline"
                        : group.title === "Yesterday"
                        ? "time-outline"
                        : "calendar-outline"
                    }
                    size={14}
                    color={
                      group.title === "Today"
                        ? theme.colors.primary[600]
                        : theme.colors.text.secondary
                    }
                  />
                  <Text
                    style={[
                      styles.dateBadgeText,
                      group.title === "Today" && styles.dateBadgeTextToday,
                    ]}
                  >
                    {group.title}
                  </Text>
                </View>
                <Text style={styles.groupSummaryText}>
                  {group.orders.length} {group.orders.length === 1 ? "trip" : "trips"} • +₹{group.totalEarnings}
                </Text>
              </View>

              {/* Orders in this Date Group */}
              <View style={styles.deliveriesList}>
                {group.orders.map((order, index) => (
                  <RiderDoneOrderRow
                    key={order.id}
                    order={order}
                    onPress={onOrderPress}
                    isLast={index === group.orders.length - 1}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  sectionBadge: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  groupedListContainer: {
    gap: 16,
  },
  groupSection: {
    gap: 8,
  },
  dateDividerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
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
  groupSummaryText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.tertiary,
  },
  centeredCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 8,
    minHeight: 180,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
    marginTop: 6,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.surface.disabled,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  emptySubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  errorTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.danger[600],
  },
  errorSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
  },
  deliveriesList: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
});
