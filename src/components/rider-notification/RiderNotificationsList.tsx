import React from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { RiderNotificationItem } from "../../api/rider-api.type";
import RiderNotificationCard from "./RiderNotificationCard";
import { NotificationFilterType } from "./RiderNotificationFilterPills";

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

export default function RiderNotificationsList({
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
  if (isLoading && !isRefetching) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
        <Text style={styles.loadingText}>Loading notifications...</Text>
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
    return (
      <View style={styles.centerContainer}>
        <View style={styles.emptyIconCircle}>
          <Ionicons
            name="notifications-off-outline"
            size={36}
            color="#9CA3AF"
          />
        </View>
        <Text style={styles.emptyTitle}>
          {activeFilter === "unread"
            ? "No unread notifications"
            : "No notifications yet"}
        </Text>
        <Text style={styles.emptySubtitle}>
          {activeFilter === "unread"
            ? "You're all caught up with your delivery tasks!"
            : "New order alerts and delivery updates will show up here."}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={notifications}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <RiderNotificationCard item={item} onPress={onItemPress} />
      )}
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
