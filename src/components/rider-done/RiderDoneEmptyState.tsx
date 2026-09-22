import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface RiderDoneEmptyStateProps {
  isLoading: boolean;
  refreshing: boolean;
  error?: Error | null;
  onRetry: () => void;
}

function RiderDoneEmptyState({
  isLoading,
  refreshing,
  error,
  onRetry,
}: RiderDoneEmptyStateProps) {
  if (isLoading && !refreshing) {
    return (
      <View style={styles.centeredCard}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
        <Text style={styles.loadingText}>Loading delivered orders...</Text>
      </View>
    );
  }

  if (error) {
    return (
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
    );
  }

  return (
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
  );
}

const styles = StyleSheet.create({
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
    marginTop: 8,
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
});

export default React.memo(RiderDoneEmptyState);
