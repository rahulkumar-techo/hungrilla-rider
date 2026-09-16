import React, { useCallback, useRef, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import ScreenPlaceholder from "@/components/layout/ScreenPlaceholder";
import { theme } from "@/themes";
import { useUserStore } from "@/store/user.store";
import RiderHeader from "../components/RiderHeader";
import { useDeliveredItems, useRiderEarnings } from "../hooks/userRider";
import { DeliveredOrder } from "../api/rider-api.type";
import DeliveredOrderDetailsBottomSheet, {
  DeliveredOrderDetailsBottomSheetRef,
} from "../components/DeliveredOrderDetailsBottomSheet";
import RiderDoneEarningsHero from "../components/rider-done/RiderDoneEarningsHero";
import RiderDoneMetricsGrid from "../components/rider-done/RiderDoneMetricsGrid";
import RiderDoneOrdersList from "../components/rider-done/RiderDoneOrdersList";
import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";

const TAB_BAR_HEIGHT = 64;

export default function RiderDoneScreen() {
  const isTransitionComplete = useTransitionLock({ animationDuration: 180 });
  const user = useUserStore((state) => state.user);
  const riderId = user?.id || (user as any)?._id;
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const [refreshing, setRefreshing] = useState(false);

  // Ref to control the details BottomSheetModal
  const detailsSheetRef = useRef<DeliveredOrderDetailsBottomSheetRef>(null);

  // Fetch delivered orders (⚡ Hook enabled depends on transition completion to save JS bandwidth)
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

  // Fetch earnings summary metrics
  const {
    data: earnedData,
    isLoading: isEarningsLoading,
    refetch: refetchEarnings,
  } = useRiderEarnings();

  // Pull-to-refresh handler for both orders and earnings
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchOrders(), refetchEarnings()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchOrders, refetchEarnings]);

  // Open the bottom sheet with all details for the tapped order card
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

  if (!isTransitionComplete) {
    return <ScreenPlaceholder />;
  }

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Completed Deliveries" />

      <ScrollView
        contentContainerStyle={[
          styles.container,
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
          {/* 1. HERO EARNINGS CARD: Today's Summary */}
          <RiderDoneEarningsHero
            todayEarnings={todayEarnings}
            completedToday={completedToday}
            weekEarnings={weekEarnings}
            unpaidEarnings={unpaidEarnings}
            isLoading={isEarningsLoading}
          />

          {/* 2. LIFETIME METRICS GRID */}
          <RiderDoneMetricsGrid
            totalLifetimeEarnings={totalLifetimeEarnings}
            totalCompletedTrips={totalCompletedTrips}
            isLoading={isEarningsLoading}
          />

          {/* 3. DELIVERED ORDERS LIST & STATES */}
          <RiderDoneOrdersList
            orders={orders}
            isLoading={isOrdersLoading}
            refreshing={refreshing}
            error={ordersError as Error | null}
            onRetry={refetchOrders}
            onOrderPress={handleOrderCardPress}
          />
        </ScrollView>

      {/* 4. BOTTOM SHEET MODAL: Order Details Full View */}
      <DeliveredOrderDetailsBottomSheet ref={detailsSheetRef} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 16,
  },
});
