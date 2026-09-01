import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "@/themes";

export type NotificationFilterType = "all" | "unread" | "delivery";

interface RiderNotificationFilterPillsProps {
  activeFilter: NotificationFilterType;
  totalCount: number;
  unreadCount: number;
  onSelectFilter: (filter: NotificationFilterType) => void;
}

export default function RiderNotificationFilterPills({
  activeFilter,
  totalCount,
  unreadCount,
  onSelectFilter,
}: RiderNotificationFilterPillsProps) {
  return (
    <View style={styles.filterRow}>
      <TouchableOpacity
        style={[
          styles.filterPill,
          activeFilter === "all" && styles.activeFilterPill,
        ]}
        onPress={() => onSelectFilter("all")}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.filterPillText,
            activeFilter === "all" && styles.activeFilterPillText,
          ]}
        >
          All ({totalCount})
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.filterPill,
          activeFilter === "unread" && styles.activeFilterPill,
        ]}
        onPress={() => onSelectFilter("unread")}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.filterPillText,
            activeFilter === "unread" && styles.activeFilterPillText,
          ]}
        >
          Unread ({unreadCount})
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.filterPill,
          activeFilter === "delivery" && styles.activeFilterPill,
        ]}
        onPress={() => onSelectFilter("delivery")}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.filterPillText,
            activeFilter === "delivery" && styles.activeFilterPillText,
          ]}
        >
          Deliveries
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: "#FFFFFF",
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  activeFilterPill: {
    backgroundColor: "#111827",
  },
  filterPillText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  activeFilterPillText: {
    color: "#FFFFFF",
  },
});
