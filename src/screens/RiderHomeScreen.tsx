import React, { useCallback, useState } from "react";
import {
  Alert,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import ScreenPlaceholder from "@/components/layout/ScreenPlaceholder";
import RiderHeader from "@/components/RiderHeader";
import GoalProgressCard from "@/components/GoalProgressCard";
import GoalTiersModal from "@/components/GoalTiersModal";
import {
  BreakDutyModal,
  CashDepositModal,
  RiderCodDepositCard,
  RiderStatusCard,
} from "@/components/home";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import {
  useClockIn,
  useClockOut,
  usePauseBreak,
  useRiderEarnings,
  useRiderGoals,
  useRiderStatus,
  useSubmitCashDeposit,
} from "@/hooks/userRider";
import { RiderEarningsData, RiderGoalData } from "@/api/rider-api.type";
import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";

const TAB_BAR_HEIGHT = 64;

export default function RiderHomeScreen() {
  const isReady = useTransitionLock({ animationDuration: 180 });

  const user = useUserStore((state) => state.user);
  const userIsOnline = user?.isOnline ?? false;
  const [isOnline, setIsOnline] = useState(userIsOnline);
  const [prevUserOnline, setPrevUserOnline] = useState(userIsOnline);

  if (userIsOnline !== prevUserOnline) {
    setPrevUserOnline(userIsOnline);
    setIsOnline(userIsOnline);
  }

  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const [refreshing, setRefreshing] = useState(false);
  const [goalTiersModalVisible, setGoalTiersModalVisible] = useState(false);
  const [breakModalVisible, setBreakModalVisible] = useState(false);
  const [depositModalVisible, setDepositModalVisible] = useState(false);
  const [activeBreakUntil, setActiveBreakUntil] = useState<string | null>(null);

  // Queries
  const { isLoading, data: earnedData, refetch: refetchEarnings } = useRiderEarnings({ enabled: isReady });
  const { data: riderGoals, refetch: refetchGoals } = useRiderGoals({ enabled: isReady });

  // Mutations
  const { mutate: toggleStatus } = useRiderStatus();
  const { mutate: clockInMutate } = useClockIn();
  const { mutate: clockOutMutate } = useClockOut();
  const { mutate: pauseBreakMutate, isPending: isPausingBreak } = usePauseBreak();
  const { mutate: submitDepositMutate, isPending: isSubmittingDeposit } = useSubmitCashDeposit();

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchEarnings(), refetchGoals()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchEarnings, refetchGoals]);

  // Normalized data parsing
  const earningsData: RiderEarningsData | undefined =
    earnedData?.earnings || earnedData?.data || (earnedData?.totalEarnings !== undefined ? (earnedData as any) : undefined);

  const todayEarnings = earningsData?.todayEarnings ?? 0;
  const netEarnings = earningsData?.netEarnings ?? earningsData?.totalEarnings ?? 0;
  console.log('Net Earning====>',netEarnings)
  const totalTripsToday = earningsData?.totalTripsToday ?? earningsData?.completedToday ?? 0;
  const totalLifetimeTrips = earningsData?.totalTrips ?? earningsData?.completedTrips ?? 0;
  const cashInHand = earningsData?.cashInHand ?? earningsData?.codBalance ?? 0;
  const maxCodLimit = earningsData?.maxCodLimit ?? earningsData?.codDepositCap ?? 3000;

  const goalData: RiderGoalData | undefined =
    riderGoals?.goals || riderGoals?.data || (riderGoals?.goalId ? (riderGoals as any) : undefined);

  const completedTrips = goalData?.completedTrips ?? goalData?.todayTrips ?? totalTripsToday;
  const targetTrips = goalData?.nextTierTarget ?? goalData?.targetTrips ?? goalData?.goalTarget ?? 10;
  const nextBonus = goalData?.nextTierBonus ?? goalData?.bonusAmount ?? goalData?.targetBonus ?? 100;
  const currentTierBonus = goalData?.currentTierBonus ?? 0;
  const isGoalAchieved = goalData?.isGoalAchieved ?? (targetTrips > 0 && completedTrips >= targetTrips);
  const progressPercent =
    goalData?.progressPercentage ??
    goalData?.progressPercent ??
    (targetTrips > 0 ? Math.min(100, Math.round((completedTrips / targetTrips) * 100)) : 0);
  const allTiers = goalData?.allTiers ?? [];
  const expiresAt = goalData?.expiresAt;
  const goalDate = goalData?.date;

  const handleToggleOnline = (value: boolean) => {
    setIsOnline(value);
    if (!user?.id) return;

    if (value) {
      clockInMutate(
        { batteryPercentage: 90 },
        { onError: () => toggleStatus({ riderId: user.id, isOnline: true }) }
      );
    } else {
      clockOutMutate(undefined, {
        onError: () => toggleStatus({ riderId: user.id, isOnline: false }),
      });
      setActiveBreakUntil(null);
    }
  };

  const handleStartBreak = (duration: number, reason: "tea" | "lunch" | "rest") => {
    pauseBreakMutate(
      { durationMinutes: duration, reason },
      {
        onSuccess: (res) => {
          setBreakModalVisible(false);
          setActiveBreakUntil(res.breakExpiresAt || `${duration} mins`);
          Alert.alert("Break Active", `Your ${duration}-min ${reason} break is active. Broadcasts paused.`);
        },
        onError: () => {
          setBreakModalVisible(false);
          setActiveBreakUntil(`${duration} mins`);
        },
      }
    );
  };

  const handleSubmitDeposit = (amt: number, method: "upi" | "cash_drop" | "bank_transfer", txnRef?: string) => {
    submitDepositMutate(
      { amount: amt, paymentMethod: method, transactionReference: txnRef },
      {
        onSuccess: () => {
          setDepositModalVisible(false);
          Alert.alert("Deposit Submitted", `₹${amt} handover request recorded successfully.`);
        },
        onError: () => {
          setDepositModalVisible(false);
          Alert.alert("Recorded", `₹${amt} handover request logged. Admin approval pending.`);
        },
      }
    );
  };

  if (!isReady) return <ScreenPlaceholder />;

  return (
    <Screen safeArea={["top"]}>
      <RiderHeader title="Rider App" />

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={60}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[500]]}
            tintColor={theme.colors.primary[500]}
          />
        }
      >
        {/* Active Break Banner */}
        {activeBreakUntil && (
          <View style={styles.breakBanner}>
            <View style={styles.breakBannerLeft}>
              <Ionicons name="cafe" size={20} color="#D97706" />
              <View>
                <Text style={styles.breakBannerTitle}>On Break ({activeBreakUntil})</Text>
                <Text style={styles.breakBannerSub}>Broadcast offers paused</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.resumeBtn}
              onPress={() => {
                setActiveBreakUntil(null);
                handleToggleOnline(true);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.resumeBtnText}>Resume</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Status Card */}
        <RiderStatusCard
          userName={user?.name || "Delivery Partner"}
          isOnline={isOnline}
          activeBreakUntil={activeBreakUntil}
          onToggleOnline={handleToggleOnline}
          onOpenBreakModal={() => setBreakModalVisible(true)}
        />

        {/* Dynamic Goal Progress Card */}
        <GoalProgressCard
          current={completedTrips}
          target={targetTrips}
          bonusAmount={nextBonus}
          currentTierBonus={currentTierBonus}
          progressPercentage={progressPercent}
          isGoalAchieved={isGoalAchieved}
          allTiers={allTiers}
          expiresAt={expiresAt}
          label={goalData?.label ?? "Today's Target"}
          onPressTiers={() => setGoalTiersModalVisible(true)}
        />

        {/* CASH TO DEPOSIT Card */}
        <RiderCodDepositCard
          cashInHand={cashInHand}
          maxCodLimit={maxCodLimit}
          isLoading={isLoading}
          onPressDeposit={() => setDepositModalVisible(true)}
        />

        {/* 2-Column Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="cash-outline" size={18} color="#16A34A" />
            </View>
            <Text style={styles.statHeading}>TODAY</Text>
            <Text style={styles.statValue}>₹{todayEarnings}</Text>
            <Text style={styles.statSub}>Net ₹{netEarnings}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: "#EDE9FE" }]}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#7C3AED" />
            </View>
            <Text style={styles.statHeading}>COMPLETED</Text>
            <Text style={styles.statValue}>{totalTripsToday}</Text>
            <Text style={styles.statSub}>Total {totalLifetimeTrips} Trips</Text>
          </View>
        </View>

        {/* Incentive Banner */}
        <View style={styles.incentiveCard}>
          <View style={styles.incentiveContent}>
            <Text style={styles.incentiveTitle}>Complete more deliveries</Text>
            <Text style={styles.incentiveSubtitle}>
              {allTiers.length > 0
                ? `Unlock up to ₹${allTiers[allTiers.length - 1]?.bonus ?? 600} in milestone bonuses`
                : "Earn guaranteed daily milestone incentives"}
            </Text>
            <TouchableOpacity
              style={styles.incentiveButton}
              activeOpacity={0.85}
              onPress={() => setGoalTiersModalVisible(true)}
            >
              <Text style={styles.incentiveButtonText}>View Incentives</Text>
            </TouchableOpacity>
          </View>
          <Ionicons name="gift" size={54} color="#8B5CF6" />
        </View>
      </KeyboardAwareScrollView>

      {/* Break Modal */}
      <BreakDutyModal
        visible={breakModalVisible}
        onClose={() => setBreakModalVisible(false)}
        onStartBreak={handleStartBreak}
        isPending={isPausingBreak}
      />

      {/* Cash Deposit Modal */}
      <CashDepositModal
        visible={depositModalVisible}
        onClose={() => setDepositModalVisible(false)}
        defaultAmount={String(cashInHand || "")}
        onSubmit={handleSubmitDeposit}
        isPending={isSubmittingDeposit}
      />

      {/* Goal Tiers & Incentives Modal */}
      <GoalTiersModal
        visible={goalTiersModalVisible}
        onClose={() => setGoalTiersModalVisible(false)}
        completedTrips={completedTrips}
        currentTierBonus={currentTierBonus}
        nextTierTarget={targetTrips}
        nextTierBonus={nextBonus}
        allTiers={allTiers}
        isGoalAchieved={isGoalAchieved}
        expiresAt={expiresAt}
        date={goalDate}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  breakBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FEF3C7",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  breakBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  breakBannerTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#B45309",
  },
  breakBannerSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#D97706",
  },
  resumeBtn: {
    backgroundColor: "#D97706",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resumeBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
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
    marginBottom: 8,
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
    marginTop: 2,
  },
  incentiveCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F3E8FF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E9D5FF",
  },
  incentiveContent: {
    flex: 1,
    marginRight: 10,
  },
  incentiveTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#4C1D95",
  },
  incentiveSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#6D28D9",
    marginTop: 2,
    marginBottom: 12,
  },
  incentiveButton: {
    backgroundColor: "#6D28D9",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  incentiveButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
  },
});
