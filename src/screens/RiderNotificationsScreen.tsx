import React, { useCallback, useMemo, useState } from "react";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { useRiderNotification } from "../hooks/useRiderNotification";
import { RiderNotificationItem } from "../api/rider-api.type";
import RiderNotificationsHeader from "../components/rider-notification/RiderNotificationsHeader";
import {
  RiderNotificationFilterPills,
  NotificationFilterType,
} from "../components/rider-notification/RiderNotificationFilterPills";
import { RiderNotificationsList } from "../components/rider-notification/RiderNotificationsList";
import RiderNotificationsSkeleton from "../components/rider-notification/RiderNotificationsSkeleton";
import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";

export default function RiderNotificationsScreen() {
  const isReady = useTransitionLock({ animationDuration: 180 });
  const { bottom: safeBottom } = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] =
    useState<NotificationFilterType>("all");

  // Hook for rider notifications (deferred until screen animation completes)
  const {
    notifications,
    isLoading,
    isRefetching,
    error,
    refetch,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead,
  } = useRiderNotification(1, 100, { enabled: isReady });

  const readCount = useMemo(
    () => Math.max(0, notifications.length - unreadCount),
    [notifications.length, unreadCount]
  );

  // Filtered notifications list
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeFilter === "unread") return !item.read;
      if (activeFilter === "read") return item.read;
      if (activeFilter === "delivery") {
        return (
          item.category === "delivery" ||
          item.role === "delivery" ||
          item.type?.includes("delivery")
        );
      }
      return true;
    });
  }, [notifications, activeFilter]);

  // Handle tapping a notification card
  const handleItemPress = useCallback(
    (item: RiderNotificationItem) => {
      // Mark as read if not already read
      if (!item.read) {
        markAsRead(item.id);
      }

      // If notification has order ID or deepLink, handle navigation
      if (item.orderId) {
        router.push("/(tabs)/active" as any);
      } else if (item.deepLink) {
        if (item.deepLink.startsWith("/")) {
          router.push(item.deepLink as any);
        }
      }
    },
    [markAsRead]
  );

  if (!isReady) {
    return <RiderNotificationsSkeleton />;
  }

  return (
    <Screen safeArea={["top"]}>
      {/* 1. SCREEN HEADER */}
      <RiderNotificationsHeader
        unreadCount={unreadCount}
        isMarkingAllRead={isMarkingAllRead}
        onBack={() => router.back()}
        onMarkAllAsRead={() => markAllAsRead()}
      />

      {/* 2. FILTER PILLS */}
      <RiderNotificationFilterPills
        activeFilter={activeFilter}
        totalCount={notifications.length}
        unreadCount={unreadCount}
        readCount={readCount}
        onSelectFilter={setActiveFilter}
      />

      {/* 3. NOTIFICATIONS LIST & STATES */}
      <RiderNotificationsList
        notifications={filteredNotifications}
        activeFilter={activeFilter}
        isLoading={isLoading}
        isRefetching={isRefetching}
        error={error as Error | null}
        onRefresh={() => refetch()}
        onRetry={() => refetch()}
        onItemPress={handleItemPress}
        bottomInset={safeBottom}
      />
    </Screen>
  );
}
