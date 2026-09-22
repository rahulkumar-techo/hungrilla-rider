import React, { memo } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface OfflineStateViewProps {
  onRefresh: () => void;
  isChecking?: boolean;
}

export const OfflineStateView = memo(function OfflineStateView({
  onRefresh,
  isChecking = false,
}: OfflineStateViewProps) {
  return (
    <View style={styles.container}>
      {/* Offline Status Badge */}
      <View style={styles.iconCircle}>
        <Ionicons
          name="cloud-offline-outline"
          size={52}
          color={theme.colors.danger[500]}
        />
      </View>

      {/* Title & Message */}
      <Text style={styles.title}>No Internet Connection</Text>
      <Text style={styles.subtitle}>
        Check your connection, then refresh the page
      </Text>

      {/* Manual Retry Action */}
      <TouchableOpacity
        style={[styles.retryButton, isChecking && styles.retryButtonDisabled]}
        onPress={onRefresh}
        disabled={isChecking}
        activeOpacity={0.8}
      >
        {isChecking ? (
          <ActivityIndicator size="small" color="#ffffff" />
        ) : (
          <View style={styles.buttonContent}>
            <Ionicons name="refresh" size={18} color="#ffffff" style={styles.buttonIcon} />
            <Text style={styles.retryButtonText}>Refresh</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: theme.colors.background.primary,
  },
  iconCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: theme.colors.danger[100],
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 28,
    maxWidth: 280,
  },
  retryButton: {
    backgroundColor: theme.colors.primary[500],
    paddingVertical: 13,
    paddingHorizontal: 32,
    borderRadius: 999,
    minWidth: 160,
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: theme.colors.primary[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  retryButtonDisabled: {
    opacity: 0.7,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonIcon: {
    marginRight: 8,
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontFamily: theme.typography.family.semiBold,
  },
});

