import React, { useCallback } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { RiderNotificationItem } from "../../api/rider-api.type";
import { RiderNotificationCard } from "./RiderNotificationCard";
import { NotificationFilterType } from "./RiderNotificationFilterPills";
import { Skeleton, SkeletonCard } from "@/components/common";

interface RiderNotificationsListProps {
  notifications: RiderNotificationItem[];
  activeFilter: NotificationFilterType;
  isLoading?: boolean;
  isRefetching?: boolean;
  error?: Error | null;
  onRefresh: () => void;
  onRetry: () => void;
  onItemPress: (item: RiderNotificationItem) => void;
  bottomInset?: number;
}

function RiderNotificationsListComponent({
  notifications,
  activeFilter,
  isLoading = false,
  isRefetching = false,
  error = null,
  onRefresh,
  onRetry,
  onItemPress,
  bottomInset = 24,
}: RiderNotificationsListProps) {
  const renderItem = useCallback(
    ({ item }: { item: RiderNotificationItem }) => (
      <RiderNotificationCard item={item} onPress={onItemPress} />
    ),
    [onItemPress]
  );

  const keyExtractor = useCallback((item: RiderNotificationItem) => item.id, []);

  if (isLoading && !isRefetching) {
    return (
      <View style={[styles.listContainer, { paddingBottom: bottomInset + 24 }]}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <SkeletonCard key={`notif-skel-${idx}`} style={{ gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
              <Skeleton width={36} height={36} circle />
              <View style={{ flex: 1, gap: 4 }}>
                <Skeleton width="70%" height={14} />
                <Skeleton width="40%" height={10} />
              </View>
            </View>
            <Skeleton width="95%" height={12} />
            <Skeleton width="75%" height={12} />
          </SkeletonCard>
        ))}
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={40}
          color={theme.colors.danger[500]}
        />
        <Text style={styles.errorTitle}>Failed to load notifications</Text>
        <Text style={styles.errorSub}>{error.message}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (notifications.length === 0) {
    let emptyTitle = "No notifications yet";
    let emptySubtitle = "New order alerts and delivery updates will show up here.";

    if (activeFilter === "unread") {
      emptyTitle = "No unread notifications";
      emptySubtitle = "You're all caught up with your delivery tasks!";
    } else if (activeFilter === "read") {
      emptyTitle = "No read notifications";
      emptySubtitle = "Notifications you've read will be cataloged here.";
    } else if (activeFilter === "delivery") {
      emptyTitle = "No delivery alerts";
      emptySubtitle = "Broadcast orders and active delivery updates will show up here.";
    }

    return (
      <View style={styles.centerContainer}>
        <View style={styles.emptyIconCircle}>
          <Ionicons
            name="notifications-off-outline"
            size={36}
            color="#9CA3AF"
          />
        </View>
        <Text style={styles.emptyTitle}>{emptyTitle}</Text>
        <Text style={styles.emptySubtitle}>{emptySubtitle}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={notifications}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={5}
      removeClippedSubviews={Platform.OS === "android"}
      contentContainerStyle={[
        styles.listContainer,
        { paddingBottom: bottomInset + 24 },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={onRefresh}
          colors={[theme.colors.primary[500]]}
          tintColor={theme.colors.primary[500]}
        />
      }
    />
  );
}

export const RiderNotificationsList = React.memo(RiderNotificationsListComponent);
export default RiderNotificationsList;

const styles = StyleSheet.create({
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 8,
    minHeight: 300,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#6B7280",
    marginTop: 8,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 18,
  },
  errorTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.danger[600],
  },
  errorSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 10,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
  },
});
