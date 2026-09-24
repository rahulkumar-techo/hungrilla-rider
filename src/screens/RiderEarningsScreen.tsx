import React, { useCallback, useMemo, useState } from "react";
import { RefreshControl, StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { SkeletonScreen } from "@/components/common";
import RiderHeader from "@/components/RiderHeader";
import { theme } from "@/themes";
import {
  useCashDeposits,
  useRiderEarnings,
  useRiderPayouts,
} from "@/hooks/userRider";
import {
  RecentEarningItem,
  RiderEarningsData,
  Trip,
} from "@/api/rider-api.type";
import {
  EarningsBreakdownCard,
  EarningsCodCard,
  EarningsDepositRow,
  EarningsEmptyState,
  EarningsHeroCard,
  EarningsListItem,
  EarningsPayoutRow,
  EarningsTabBar,
  EarningsTabType,
  EarningsTripRow,
  formatDateGroupLabel,
  TripDateHeader,
} from "@/components/earnings";
import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";

export default function RiderEarningsScreen() {
  // ⚡ Delay heavy queries and list computations until the native screen slide finishes
  const isReady = useTransitionLock({ animationDuration: 180 });

  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 16) + 20;

  const [activeTab, setActiveTab] = useState<EarningsTabType>("trips");
  const [refreshing, setRefreshing] = useState(false);

  // Financial queries (deferred until transition completes)
  const {
    data: rawEarnings,
    isLoading: isEarningsLoading,
    refetch: refetchEarnings,
  } = useRiderEarnings({ enabled: isReady });

  const {
    data: payoutsData,
    refetch: refetchPayouts,
  } = useRiderPayouts({ enabled: isReady });

  const {
    data: depositsData,
    refetch: refetchDeposits,
  } = useCashDeposits({ enabled: isReady });

  // Pull-to-refresh all finance queries
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchEarnings(),
        refetchPayouts(),
        refetchDeposits(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchEarnings, refetchPayouts, refetchDeposits]);

  // Extract normalized earnings
  const earnings: RiderEarningsData | undefined =
    rawEarnings?.earnings ||
    rawEarnings?.data ||
    (rawEarnings?.totalEarnings !== undefined
      ? (rawEarnings as any)
      : undefined);

  const netEarnings = earnings?.netEarnings ?? earnings?.totalEarnings ?? 0;
  const todayEarnings = earnings?.todayEarnings ?? 0;
  const weeklyEarnings =
    earnings?.weeklyEarnings ?? earnings?.weekEarnings ?? 0;
  const cashInHand = earnings?.cashInHand ?? earnings?.codBalance ?? 0;
  const maxCodLimit =
    earnings?.maxCodLimit ?? earnings?.codDepositCap ?? 3000;
  const breakdown = earnings?.breakdown;

  // 1. Trips Tab Data
  const tripsData = useMemo<EarningsListItem[]>(() => {
    const recentEarnings =
      Array.isArray(earnings?.recentEarnings) &&
      earnings.recentEarnings.length > 0
        ? earnings.recentEarnings
        : Array.isArray(earnings?.trips)
        ? earnings.trips
        : [];

    if (recentEarnings.length === 0) {
      return [
        {
          type: "empty_state",
          id: "empty_trips",
          title: "No trip earnings recorded",
          subtitle: "Completed trips and incentives will appear here.",
          icon: "receipt-outline",
        },
      ];
    }

    const sortedTrips = [...recentEarnings].sort(
      (a, b) =>
        new Date(b?.createdAt ?? 0).getTime() -
        new Date(a?.createdAt ?? 0).getTime()
    );

    const map = new Map<string, (Trip | RecentEarningItem)[]>();
    sortedTrips.forEach((t) => {
      const label = formatDateGroupLabel(t.createdAt);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(t);
    });

    const items: EarningsListItem[] = [];
    map.forEach((groupTrips, label) => {
      const total = groupTrips.reduce(
        (sum, t) => sum + (Number(t.amount) || 0),
        0
      );
      items.push({
        type: "trip_date_header",
        id: `date-${label}`,
        label,
        total,
      });
      const len = groupTrips.length;
      groupTrips.forEach((trip, idx) => {
        items.push({
          type: "trip_item",
          id: trip.id || `trip-${label}-${idx}`,
          trip,
          isFirst: idx === 0,
          isLast: idx === len - 1,
        });
      });
    });

    return items;
  }, [earnings]);

  // 2. Breakdown Tab Data
  const breakdownData = useMemo<EarningsListItem[]>(
    () => [{ type: "breakdown_content", id: "breakdown_content" }],
    []
  );

  // 3. Payouts Tab Data
  const payoutsDataItems = useMemo<EarningsListItem[]>(() => {
    const list = Array.isArray(payoutsData?.payouts) ? payoutsData.payouts : [];
    if (list.length === 0) {
      return [
        {
          type: "empty_state",
          id: "empty_payouts",
          title: "No bank settlements yet",
          subtitle:
            "Weekly earnings are settled directly to your registered bank account.",
          icon: "card-outline",
        },
      ];
    }

    const sortedPayouts = [...list].sort(
      (a, b) =>
        new Date(b?.payoutDate || 0).getTime() -
        new Date(a?.payoutDate || 0).getTime()
    );

    const len = sortedPayouts.length;
    return sortedPayouts.map((payout, idx) => ({
      type: "payout_item",
      id: payout.id || `payout-${idx}`,
      payout,
      isFirst: idx === 0,
      isLast: idx === len - 1,
    }));
  }, [payoutsData]);

  // 4. Deposits Tab Data
  const depositsDataItems = useMemo<EarningsListItem[]>(() => {
    const items: EarningsListItem[] = [
      { type: "deposit_summary", id: "deposit_summary" },
    ];

    const list = Array.isArray(depositsData?.deposits)
      ? depositsData.deposits
      : [];

    if (list.length === 0) {
      items.push({
        type: "empty_state",
        id: "empty_deposits",
        title: "No COD cash deposits recorded",
        subtitle:
          "Submit cash handovers at hub or via UPI to replenish your COD limit.",
        icon: "wallet-outline",
      });
      return items;
    }

    const sortedDeposits = [...list].sort(
      (a, b) =>
        new Date(b?.createdAt ?? 0).getTime() -
        new Date(a?.createdAt ?? 0).getTime()
    );

    const len = sortedDeposits.length;
    sortedDeposits.forEach((deposit, idx) => {
      items.push({
        type: "deposit_item",
        id: deposit.id || `deposit-${idx}`,
        deposit,
        isFirst: idx === 0,
        isLast: idx === len - 1,
      });
    });

    return items;
  }, [depositsData]);

  // Instant O(1) tab list selection
  const listData =
    activeTab === "trips"
      ? tripsData
      : activeTab === "breakdown"
      ? breakdownData
      : activeTab === "payouts"
      ? payoutsDataItems
      : depositsDataItems;

  // Header with Hero Card and Tab Bar
  const renderHeader = useCallback(
    () => (
      <View style={styles.headerContainer}>
        <EarningsHeroCard
          netEarnings={netEarnings}
          todayEarnings={todayEarnings}
          weeklyEarnings={weeklyEarnings}
          cashInHand={cashInHand}
          maxCodLimit={maxCodLimit}
        />
        <EarningsTabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </View>
    ),
    [
      netEarnings,
      todayEarnings,
      weeklyEarnings,
      cashInHand,
      maxCodLimit,
      activeTab,
    ]
  );

  const renderItem = useCallback(
    ({ item }: { item: EarningsListItem }) => {
      switch (item.type) {
        case "trip_date_header":
          return <TripDateHeader label={item.label} total={item.total} />;

        case "trip_item":
          return (
            <EarningsTripRow
              trip={item.trip}
              isFirst={item.isFirst}
              isLast={item.isLast}
            />
          );

        case "breakdown_content":
          return (
            <EarningsBreakdownCard
              earnings={earnings}
              breakdown={breakdown}
            />
          );

        case "payout_item":
          return (
            <EarningsPayoutRow
              payout={item.payout}
              isFirst={item.isFirst}
              isLast={item.isLast}
            />
          );

        case "deposit_summary":
          return (
            <EarningsCodCard
              cashInHand={cashInHand}
              maxCodLimit={maxCodLimit}
            />
          );

        case "deposit_item":
          return (
            <EarningsDepositRow
              deposit={item.deposit}
              isFirst={item.isFirst}
              isLast={item.isLast}
            />
          );

        case "empty_state":
          return (
            <EarningsEmptyState
              title={item.title}
              subtitle={item.subtitle}
              icon={item.icon}
            />
          );

        default:
          return null;
      }
    },
    [earnings, breakdown, cashInHand, maxCodLimit]
  );

  const getItemType = useCallback((item: EarningsListItem) => item.type, []);
  const keyExtractor = useCallback((item: EarningsListItem) => item.id, []);

  const contentContainerStyle = useMemo(
    () => ({
      paddingHorizontal: 16,
      paddingBottom: bottomPadding,
    }),
    [bottomPadding]
  );

  if (!isReady || (isEarningsLoading && !earnings)) {
    return <SkeletonScreen preset="earnings" cardCount={3} />;
  }

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Earnings & Payouts" showBack />

      <FlashList
        data={listData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        ListHeaderComponent={renderHeader}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingBottom: 4,
  },
});
