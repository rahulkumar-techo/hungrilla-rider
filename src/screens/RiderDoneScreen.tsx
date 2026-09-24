import React, { useCallback, useMemo, useRef, useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { SkeletonScreen } from "@/components/common";
import { theme } from "@/themes";
import { useUserStore } from "@/store/user.store";
import RiderHeader from "../components/RiderHeader";
import { useDeliveredItems, useRiderEarnings } from "../hooks/userRider";
import { DeliveredOrder } from "../api/rider-api.type";
import DeliveredOrderDetailsBottomSheet, {
  DeliveredOrderDetailsBottomSheetRef,
} from "../components/DeliveredOrderDetailsBottomSheet";
import {
  DoneListItem,
  RiderDoneDateHeader,
  RiderDoneEarningsHero,
  RiderDoneEmptyState,
  RiderDoneMetricsGrid,
  RiderDoneOrderRow,
} from "../components/rider-done";
import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";

const TAB_BAR_HEIGHT = 64;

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

export default function RiderDoneScreen() {
  const isTransitionComplete = useTransitionLock({ animationDuration: 180 });
  const user = useUserStore((state) => state.user);
  const riderId = user?.id || (user as any)?._id;
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const [refreshing, setRefreshing] = useState(false);
  const detailsSheetRef = useRef<DeliveredOrderDetailsBottomSheetRef>(null);

  // Delivered items query
  const {
    data: deliveredData,
    isLoading: isOrdersLoading,
    error: ordersError,
    refetch: refetchOrders,
  } = useDeliveredItems({
    riderId,
    status: "delivered",
    page: 1,
    limit: 20,
    enabled: Boolean(riderId) && isTransitionComplete,
  });

  // Earnings summary query
  const {
    data: earnedData,
    isLoading: isEarningsLoading,
    refetch: refetchEarnings,
  } = useRiderEarnings();

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchOrders(), refetchEarnings()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchOrders, refetchEarnings]);

  const handleOrderCardPress = useCallback((order: DeliveredOrder) => {
    detailsSheetRef.current?.present(order);
  }, []);

  const orders: DeliveredOrder[] = deliveredData?.orders ?? [];
  const totalDeliveries = deliveredData?.total ?? orders.length;

  const earningsData =
    earnedData?.earnings || earnedData?.data || (earnedData?.totalEarnings !== undefined ? (earnedData as any) : undefined);

  const todayEarnings = earningsData?.todayEarnings ?? 0;
  const completedToday = earningsData?.totalTripsToday ?? earningsData?.completedToday ?? 0;
  const weekEarnings = earningsData?.weeklyEarnings ?? earningsData?.weekEarnings ?? 0;
  const unpaidEarnings = earningsData?.netEarnings ?? earningsData?.unpaidTotal ?? 0;
  const totalLifetimeEarnings = earningsData?.totalEarnings ?? 0;
  const totalCompletedTrips = earningsData?.totalTrips ?? earningsData?.completedTrips ?? totalDeliveries;

  // Flatten and memoize list items with date group headers for optimal FlashList recycling
  const listData = useMemo<DoneListItem[]>(() => {
    const rawOrders: DeliveredOrder[] = deliveredData?.orders ?? [];
    if (!rawOrders || rawOrders.length === 0) return [];

    const map = new Map<string, { totalEarnings: number; orders: DeliveredOrder[] }>();

    rawOrders.forEach((order) => {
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

    const items: DoneListItem[] = [];
    map.forEach((val, title) => {
      items.push({
        type: "date_header",
        id: `header-${title}`,
        title,
        count: val.orders.length,
        totalEarnings: val.totalEarnings,
      });
      const len = val.orders.length;
      val.orders.forEach((order, idx) => {
        items.push({
          type: "order",
          id: order.id || `order-${title}-${idx}`,
          order,
          isFirstInGroup: idx === 0,
          isLastInGroup: idx === len - 1,
        });
      });
    });

    return items;
  }, [deliveredData?.orders]);

  const renderHeader = useCallback(
    () => (
      <View style={styles.headerContainer}>
        <RiderDoneEarningsHero
          todayEarnings={todayEarnings}
          completedToday={completedToday}
          weekEarnings={weekEarnings}
          unpaidEarnings={unpaidEarnings}
          isLoading={isEarningsLoading}
        />

        <RiderDoneMetricsGrid
          totalLifetimeEarnings={totalLifetimeEarnings}
          totalCompletedTrips={totalCompletedTrips}
          isLoading={isEarningsLoading}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Delivered Orders</Text>
          {orders.length > 0 && (
            <Text style={styles.sectionBadge}>
              {orders.length} Completed
            </Text>
          )}
        </View>
      </View>
    ),
    [
      todayEarnings,
      completedToday,
      weekEarnings,
      unpaidEarnings,
      isEarningsLoading,
      totalLifetimeEarnings,
      totalCompletedTrips,
      orders.length,
    ]
  );

  const renderEmpty = useCallback(() => (
    <RiderDoneEmptyState
      isLoading={isOrdersLoading}
      refreshing={refreshing}
      error={ordersError as Error | null}
      onRetry={() => refetchOrders()}
    />
  ), [isOrdersLoading, refreshing, ordersError, refetchOrders]);

  const renderItem = useCallback(
    ({ item }: { item: DoneListItem }) => {
      if (item.type === "date_header") {
        return (
          <RiderDoneDateHeader
            title={item.title}
            count={item.count}
            totalEarnings={item.totalEarnings}
          />
        );
      }

      return (
        <View
          style={[
            styles.orderCardRow,
            item.isFirstInGroup && styles.orderCardTop,
            item.isLastInGroup && styles.orderCardBottom,
            item.isFirstInGroup && item.isLastInGroup && styles.orderCardSingle,
          ]}
        >
          <RiderDoneOrderRow
            order={item.order}
            onPress={handleOrderCardPress}
            isLast={item.isLastInGroup}
          />
        </View>
      );
    },
    [handleOrderCardPress]
  );

  const keyExtractor = useCallback((item: DoneListItem) => item.id, []);
  const getItemType = useCallback((item: DoneListItem) => item.type, []);
  const contentContainerStyle = useMemo(
    () => ({
      paddingHorizontal: 16,
      paddingBottom: bottomPadding,
    }),
    [bottomPadding]
  );

  if (!isTransitionComplete || (isOrdersLoading && !deliveredData)) {
    return <SkeletonScreen preset="done" cardCount={3} />;
  }

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Completed Deliveries" />

      <FlashList
        data={listData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={contentContainerStyle}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[500]]}
            tintColor={theme.colors.primary[500]}
          />
        }
      />

      <DeliveredOrderDetailsBottomSheet ref={detailsSheetRef} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    gap: 16,
    paddingBottom: 12,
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
  orderCardRow: {
    backgroundColor: theme.colors.surface.primary,
    paddingHorizontal: 16,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border.light,
  },
  orderCardTop: {
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderTopWidth: 1,
    paddingTop: 4,
  },
  orderCardBottom: {
    borderBottomLeftRadius: theme.radius.lg,
    borderBottomRightRadius: theme.radius.lg,
    borderBottomWidth: 1,
    paddingBottom: 4,
    marginBottom: 6,
    ...theme.shadow.sm,
  },
  orderCardSingle: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    paddingVertical: 4,
    marginBottom: 6,
    ...theme.shadow.sm,
  },
});
