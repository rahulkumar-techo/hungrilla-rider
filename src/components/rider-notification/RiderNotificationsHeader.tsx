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

interface RiderNotificationsHeaderProps {
  unreadCount: number;
  isMarkingAllRead: boolean;
  onBack: () => void;
  onMarkAllAsRead: () => void;
}

export default function RiderNotificationsHeader({
  unreadCount,
  isMarkingAllRead,
  onBack,
  onMarkAllAsRead,
}: RiderNotificationsHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>

        <View>
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>Notifications</Text>
            {unreadCount > 0 && (
              <View style={styles.unreadCountBadge}>
                <Text style={styles.unreadCountText}>{unreadCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.headerSubtitle}>Delivery alerts & updates</Text>
        </View>
      </View>

      {unreadCount > 0 && (
        <TouchableOpacity
          style={styles.markAllButton}
          onPress={onMarkAllAsRead}
          disabled={isMarkingAllRead}
          activeOpacity={0.7}
        >
          {isMarkingAllRead ? (
            <ActivityIndicator size="small" color={theme.colors.primary[500]} />
          ) : (
            <Text style={styles.markAllText}>Mark all read</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    backgroundColor: "#FFFFFF",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 1,
  },
  unreadCountBadge: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unreadCountText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: theme.colors.primary[50],
  },
  markAllText: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[600],
  },
});
