import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";

import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { SkeletonScreen } from "@/components/common";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import { DeliveredOrder } from "../api/rider-api.type";
import ActiveOrderCard from "../components/ActiveOrderCard";
import RiderHeader from "../components/RiderHeader";
import { useDeliveredItems } from "../hooks/userRider";
import { useQueryClient } from "@tanstack/react-query";


const TAB_BAR_HEIGHT = 64;

type FilterStatus = "out_for_delivery" | "cancelled";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

interface FilterOption {
  key: FilterStatus;
  label: string;
  icon: IoniconsName;
  activeColor: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    icon: "bicycle-outline",
    activeColor: "#10B981",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    icon: "close-circle-outline",
    activeColor: "#EF4444",
  },
];

const normalizeStatus = (status?: string | null): string => {
  if (!status) return "";
  return status.trim().toLowerCase().replace(/[\s-]+/g, "_");
};

export const matchesFilter = (orderStatus?: string | null, filter: FilterStatus = "out_for_delivery"): boolean => {
  const status = normalizeStatus(orderStatus);

  // Never display delivered orders in the active orders screen
  if (status === "delivered" || status === "completed" || status === "done") {
    return false;
  }

  if (filter === "cancelled") {
    return status === "cancelled" || status === "rejected" || status === "declined" || status === "failed";
  }

  // filter === "out_for_delivery": matches active in-progress statuses (out_for_delivery, on_the_way, picked_up, placed, accepted, preparing, ready)
  if (status === "cancelled" || status === "rejected" || status === "declined" || status === "failed") {
    return false;
  }

  return (
    status === "out_for_delivery" ||
    status === "on_the_way" ||
    status === "picked_up" ||
    status === "delivering" ||
    status === "placed" ||
    status === "accepted" ||
    status === "preparing" ||
    status === "ready" ||
    !status
  );
};

export default function RiderActiveScreen() {
  const user = useUserStore((state) => state.user);
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const [selectedFilter, setSelectedFilter] = useState<FilterStatus>("out_for_delivery");
  const [refreshing, setRefreshing] = useState(false);

  const riderId = user?.id || (user as any)?._id;

  // Fetch orders assigned to this rider based on the active filter chip
  const {
    data: ordersData,
    isLoading,
    refetch,
  } = useDeliveredItems({
    riderId,
    status: selectedFilter,
    page: 1,
    limit: 20,
    enabled: Boolean(riderId),
  });

  // Filter orders with clean status matching
  const orders = useMemo(() => {
    const rawOrders: DeliveredOrder[] = ordersData?.orders ?? [];
    return rawOrders.filter((order: DeliveredOrder) => matchesFilter(order.orderStatus, selectedFilter));
  }, [ordersData?.orders, selectedFilter]);

  // Refresh handler
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const queryClient = useQueryClient();

  // Redirect to activeOrderDetails screen on card tap with instant cached data
  const handleOrderPress = useCallback((order: DeliveredOrder) => {
    queryClient.setQueryData(["activeOrderDetails", order.id], { order });
    router.push({
      pathname: "/activeOrderDetails",
      params: {
        orderId: order.id,
      },
    });
  }, [queryClient]);

  const getEmptyStateDetails = () => {
    if (selectedFilter === "cancelled") {
      return {
        icon: "close-circle-outline" as const,
        title: "No Cancelled Orders",
        subtitle: "Great job! You don't have any cancelled delivery orders.",
        showButton: false,
      };
    }
    return {
      icon: "bicycle-outline" as const,
      title: "No Active Deliveries",
      subtitle: "You don't have any ongoing deliveries right now. Check available orders to accept a new delivery task.",
      showButton: true,
    };
  };

  const emptyState = getEmptyStateDetails();


  if (isLoading && !refreshing && orders.length === 0) {
    return <SkeletonScreen preset="active" cardCount={2} />;
  }

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Deliveries" />

      {/* ========================================================================= */}
      {/* 1. SEGMENTED FILTER BAR                                                   */}
      {/* ========================================================================= */}
      <View style={styles.filterSection}>
        <View style={styles.segmentedContainer}>
          {FILTER_OPTIONS.map((option) => {
            const isSelected = selectedFilter === option.key;

            return (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.segmentTab,
                  isSelected && styles.segmentTabSelected,
                ]}
                onPress={() => setSelectedFilter(option.key)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={option.icon}
                  size={14}
                  color={isSelected ? option.activeColor : "#9CA3AF"}
                />
                <Text
                  style={[
                    styles.segmentText,
                    isSelected && styles.segmentTextSelected,
                  ]}
                  numberOfLines={1}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* ========================================================================= */}
      {/* 2. MAIN SCROLLABLE ORDERS FEED                                            */}
      {/* ========================================================================= */}
      <ScrollView
        contentContainerStyle={[
          styles.container,
          orders.length === 0 && !isLoading && styles.emptyScrollContainer,
          { paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[500]]}
            tintColor={theme.colors.primary[500]}
          />
        }
      >

        {/* Loading State */}
        {isLoading && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary[500]} />
            <Text style={styles.loadingText}>Fetching orders...</Text>
          </View>
        )}

        {/* Empty State */}
        {!isLoading && orders.length === 0 && (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name={emptyState.icon} size={44} color={theme.colors.text.tertiary} />
            </View>
            <Text style={styles.emptyTitle}>{emptyState.title}</Text>
            <Text style={styles.emptySubtitle}>{emptyState.subtitle}</Text>
            {emptyState.showButton && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => router.push("/(tabs)/available")}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyButtonText}>View Available Orders</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Orders List */}
        {!isLoading && orders.length > 0 && (
          <>
            {/* Status Summary Banner */}
            <View style={styles.summaryBanner}>
              <View style={styles.bannerLeft}>
                <View
                  style={[
                    styles.liveDot,
                    {
                      backgroundColor:
                        selectedFilter === "out_for_delivery"
                          ? "#10B981"
                          : "#EF4444",
                    },
                  ]}
                />
                <Text style={styles.summaryTitle}>
                  {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                </Text>
              </View>
              <Text style={styles.summaryHint}>Tap card for details & live actions</Text>
            </View>

            {/* List of order cards */}
            <View style={styles.ordersList}>
              {orders.map((order: DeliveredOrder) => (
                <ActiveOrderCard
                  key={order.id}
                  order={order}
                  onPress={handleOrderPress}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}


const styles = StyleSheet.create({
  filterSection: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  segmentedContainer: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  segmentTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
  },
  segmentTabSelected: {
    backgroundColor: "#FFFFFF",
    ...theme.shadow.sm,
  },
  segmentText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#6B7280",
  },
  segmentTextSelected: {
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },

  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 40,
    gap: 16,
  },
  emptyScrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  centerContainer: {
    flex: 1,
    paddingVertical: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  summaryBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  bannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  summaryTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  summaryHint: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  ordersList: {
    gap: 14,
  },
  emptyCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 18,
  },
  emptyButton: {
    marginTop: 22,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    ...theme.shadow.sm,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
    fontSize: 14,
  },
});
