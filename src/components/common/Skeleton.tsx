import React, { useEffect, useState } from "react";
import {
  Animated,
  DimensionValue,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { theme } from "@/themes";
import Screen from "../layout/Screen";

// =============================================================================
// 1. ATOMIC SKELETON PLACEHOLDER
// =============================================================================

export interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
  animated?: boolean;
}

export function Skeleton({
  width = "100%",
  height = 16,
  borderRadius = 6,
  circle = false,
  style,
  animated = true,
}: SkeletonProps) {
  const [opacityAnim] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    if (!animated) return;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.4,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacityAnim, animated]);

  const computedStyle: StyleProp<ViewStyle> = [
    styles.skeletonBase,
    {
      width,
      height,
      borderRadius: circle
        ? typeof height === "number"
          ? height / 2
          : 999
        : borderRadius,
    },
    animated && { opacity: opacityAnim },
    style,
  ];

  return <Animated.View style={computedStyle} />;
}

// =============================================================================
// 2. REUSABLE SKELETON CARD WRAPPER
// =============================================================================

export interface SkeletonCardProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonCard({ children, style }: SkeletonCardProps) {
  return <View style={[styles.cardBase, style]}>{children}</View>;
}

// =============================================================================
// 3. FULL-SCREEN SKELETON PRESETS
// =============================================================================

export type SkeletonPresetType =
  | "home"
  | "active"
  | "active-details"
  | "done"
  | "earnings"
  | "payout"
  | "notifications"
  | "custom";

export interface SkeletonScreenProps {
  preset?: SkeletonPresetType;
  children?: React.ReactNode;
  cardCount?: number;
  showHeader?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export default function SkeletonScreen({
  preset = "active",
  children,
  cardCount = 3,
  showHeader = true,
  contentContainerStyle,
}: SkeletonScreenProps) {
  return (
    <Screen safeArea={["top"]} backgroundColor={theme.colors.background.primary}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.screenContent, contentContainerStyle]}
      >
        {preset === "home" && <HomeSkeletonPreset showHeader={showHeader} />}
        {preset === "active" && (
          <ActiveSkeletonPreset count={cardCount} showHeader={showHeader} />
        )}
        {preset === "active-details" && <ActiveDetailsSkeletonPreset />}
        {preset === "done" && <DoneSkeletonPreset count={cardCount} />}
        {(preset === "earnings" || preset === "payout") && (
          <EarningsSkeletonPreset count={cardCount} />
        )}
        {preset === "notifications" && (
          <NotificationsSkeletonPreset count={cardCount} />
        )}
        {preset === "custom" && children}
      </ScrollView>
    </Screen>
  );
}

// =============================================================================
// PRESET IMPLEMENTATIONS
// =============================================================================

function HomeSkeletonPreset({ showHeader = true }: { showHeader?: boolean }) {
  return (
    <View style={styles.presetGap}>
      {showHeader && (
        <View style={styles.headerRowMock}>
          <View style={{ gap: 6 }}>
            <Skeleton width={140} height={20} borderRadius={6} />
            <Skeleton width={90} height={12} borderRadius={4} />
          </View>
          <Skeleton width={44} height={44} circle />
        </View>
      )}

      {/* Rider Status Toggle Card */}
      <SkeletonCard style={{ gap: 12 }}>
        <View style={styles.headerRowMock}>
          <Skeleton width={110} height={16} />
          <Skeleton width={50} height={26} borderRadius={13} />
        </View>
        <Skeleton width="100%" height={40} borderRadius={10} />
      </SkeletonCard>

      {/* Goal Progress Card */}
      <SkeletonCard style={{ gap: 10 }}>
        <View style={styles.headerRowMock}>
          <Skeleton width={130} height={16} />
          <Skeleton width={60} height={14} />
        </View>
        <Skeleton width="100%" height={10} borderRadius={5} />
        <View style={styles.headerRowMock}>
          <Skeleton width={80} height={12} />
          <Skeleton width={80} height={12} />
        </View>
      </SkeletonCard>

      {/* Quick Metrics Grid */}
      <View style={styles.gridTwoCol}>
        <SkeletonCard style={{ flex: 1, gap: 8 }}>
          <Skeleton width={70} height={12} />
          <Skeleton width={90} height={22} />
        </SkeletonCard>
        <SkeletonCard style={{ flex: 1, gap: 8 }}>
          <Skeleton width={70} height={12} />
          <Skeleton width={90} height={22} />
        </SkeletonCard>
      </View>
    </View>
  );
}

function ActiveSkeletonPreset({
  count = 2,
  showHeader = true,
}: {
  count?: number;
  showHeader?: boolean;
}) {
  return (
    <View style={styles.presetGap}>
      {showHeader && (
        <View style={styles.headerRowMock}>
          <Skeleton width={160} height={24} borderRadius={6} />
          <Skeleton width={70} height={24} borderRadius={12} />
        </View>
      )}

      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={`active-skeleton-${idx}`} style={{ gap: 14 }}>
          {/* Top Header Badge */}
          <View style={styles.headerRowMock}>
            <Skeleton width={90} height={20} borderRadius={6} />
            <Skeleton width={65} height={16} borderRadius={4} />
          </View>

          {/* Restaurant / Pickup Row */}
          <View style={styles.iconContentRow}>
            <Skeleton width={36} height={36} circle />
            <View style={{ flex: 1, gap: 5 }}>
              <Skeleton width="75%" height={14} />
              <Skeleton width="90%" height={11} />
            </View>
          </View>

          {/* Customer / Dropoff Row */}
          <View style={styles.iconContentRow}>
            <Skeleton width={36} height={36} circle />
            <View style={{ flex: 1, gap: 5 }}>
              <Skeleton width="65%" height={14} />
              <Skeleton width="85%" height={11} />
            </View>
          </View>

          {/* Bottom Action Bar */}
          <View style={styles.headerRowMock}>
            <Skeleton width={100} height={36} borderRadius={8} />
            <Skeleton width={140} height={36} borderRadius={8} />
          </View>
        </SkeletonCard>
      ))}
    </View>
  );
}

function ActiveDetailsSkeletonPreset() {
  return (
    <View style={styles.presetGap}>
      {/* Back button & Title */}
      <View style={styles.headerRowMock}>
        <Skeleton width={36} height={36} circle />
        <Skeleton width={150} height={20} />
        <Skeleton width={36} height={36} circle />
      </View>

      {/* Hero Status Card */}
      <SkeletonCard style={{ gap: 10 }}>
        <View style={styles.headerRowMock}>
          <Skeleton width={120} height={22} borderRadius={6} />
          <Skeleton width={80} height={22} borderRadius={11} />
        </View>
        <Skeleton width="60%" height={14} />
      </SkeletonCard>

      {/* Addresses & Customer Card */}
      <SkeletonCard style={{ gap: 12 }}>
        <Skeleton width={100} height={16} />
        <View style={styles.iconContentRow}>
          <Skeleton width={32} height={32} circle />
          <View style={{ flex: 1, gap: 4 }}>
            <Skeleton width="80%" height={13} />
            <Skeleton width="95%" height={11} />
          </View>
        </View>
        <View style={styles.iconContentRow}>
          <Skeleton width={32} height={32} circle />
          <View style={{ flex: 1, gap: 4 }}>
            <Skeleton width="70%" height={13} />
            <Skeleton width="90%" height={11} />
          </View>
        </View>
      </SkeletonCard>

      {/* Order Items Mock */}
      <SkeletonCard style={{ gap: 10 }}>
        <Skeleton width={110} height={16} />
        <View style={styles.headerRowMock}>
          <Skeleton width="60%" height={13} />
          <Skeleton width={50} height={13} />
        </View>
        <View style={styles.headerRowMock}>
          <Skeleton width="50%" height={13} />
          <Skeleton width={50} height={13} />
        </View>
        <Skeleton width="100%" height={1} style={{ marginVertical: 4 }} />
        <View style={styles.headerRowMock}>
          <Skeleton width={80} height={16} />
          <Skeleton width={70} height={18} />
        </View>
      </SkeletonCard>

      {/* Full-width Action Button Mock */}
      <Skeleton width="100%" height={48} borderRadius={12} />
    </View>
  );
}

function DoneSkeletonPreset({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.presetGap}>
      {/* Top Hero Stats */}
      <SkeletonCard style={{ gap: 12 }}>
        <Skeleton width={120} height={14} />
        <Skeleton width={160} height={28} />
        <View style={styles.gridTwoCol}>
          <View style={{ gap: 4, flex: 1 }}>
            <Skeleton width={70} height={11} />
            <Skeleton width={90} height={16} />
          </View>
          <View style={{ gap: 4, flex: 1 }}>
            <Skeleton width={70} height={11} />
            <Skeleton width={90} height={16} />
          </View>
        </View>
      </SkeletonCard>

      {/* Date Header */}
      <View style={styles.headerRowMock}>
        <Skeleton width={100} height={14} />
        <Skeleton width={50} height={14} />
      </View>

      {/* Delivered Order Rows */}
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={`done-skeleton-${idx}`} style={styles.orderRowMock}>
          <Skeleton width={38} height={38} circle />
          <View style={{ flex: 1, gap: 4 }}>
            <Skeleton width="60%" height={14} />
            <Skeleton width="85%" height={11} />
          </View>
          <Skeleton width={55} height={18} />
        </SkeletonCard>
      ))}
    </View>
  );
}

function EarningsSkeletonPreset({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.presetGap}>
      {/* Earnings Total Hero */}
      <SkeletonCard style={{ gap: 10, alignItems: "center", paddingVertical: 20 }}>
        <Skeleton width={100} height={12} />
        <Skeleton width={180} height={32} />
        <Skeleton width={120} height={36} borderRadius={18} style={{ marginTop: 6 }} />
      </SkeletonCard>

      {/* Tab Pills */}
      <View style={styles.pillsRow}>
        <Skeleton width="48%" height={38} borderRadius={10} />
        <Skeleton width="48%" height={38} borderRadius={10} />
      </View>

      {/* Transactions List */}
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={`earnings-skeleton-${idx}`} style={styles.orderRowMock}>
          <Skeleton width={36} height={36} circle />
          <View style={{ flex: 1, gap: 4 }}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="75%" height={11} />
          </View>
          <Skeleton width={60} height={16} />
        </SkeletonCard>
      ))}
    </View>
  );
}

function NotificationsSkeletonPreset({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.presetGap}>
      {/* Header */}
      <View style={styles.headerRowMock}>
        <Skeleton width={36} height={36} circle />
        <Skeleton width={140} height={20} />
        <Skeleton width={60} height={14} />
      </View>

      {/* Filter Pills */}
      <View style={styles.pillsRow}>
        <Skeleton width={65} height={32} borderRadius={16} />
        <Skeleton width={80} height={32} borderRadius={16} />
        <Skeleton width={75} height={32} borderRadius={16} />
      </View>

      {/* Notification Cards */}
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={`notif-skeleton-${idx}`} style={{ gap: 8 }}>
          <View style={styles.headerRowMock}>
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flex: 1 }}>
              <Skeleton width={36} height={36} circle />
              <View style={{ flex: 1, gap: 4 }}>
                <Skeleton width="70%" height={14} />
                <Skeleton width="40%" height={10} />
              </View>
            </View>
          </View>
          <Skeleton width="95%" height={12} />
          <Skeleton width="75%" height={12} />
        </SkeletonCard>
      ))}
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  skeletonBase: {
    backgroundColor: "#E2E8F0",
  },
  screenContent: {
    padding: 16,
    paddingBottom: 40,
  },
  presetGap: {
    gap: 12,
  },
  cardBase: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    ...theme.shadow.sm,
  },
  headerRowMock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconContentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  gridTwoCol: {
    flexDirection: "row",
    gap: 12,
  },
  orderRowMock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  pillsRow: {
    flexDirection: "row",
    gap: 8,
  },
});
