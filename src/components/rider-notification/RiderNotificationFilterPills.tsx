import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "@/themes";

export type NotificationFilterType = "all" | "unread" | "read" | "delivery";

interface RiderNotificationFilterPillsProps {
  activeFilter: NotificationFilterType;
  totalCount: number;
  unreadCount: number;
  readCount: number;
  onSelectFilter: (filter: NotificationFilterType) => void;
}

function RiderNotificationFilterPillsComponent({
  activeFilter,
  totalCount,
  unreadCount,
  readCount,
  onSelectFilter,
}: RiderNotificationFilterPillsProps) {
  return (
    <View style={styles.filterContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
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
            activeFilter === "read" && styles.activeFilterPill,
          ]}
          onPress={() => onSelectFilter("read")}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterPillText,
              activeFilter === "read" && styles.activeFilterPillText,
            ]}
          >
            Read ({readCount})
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
      </ScrollView>
    </View>
  );
}

export const RiderNotificationFilterPills = React.memo(RiderNotificationFilterPillsComponent);
export default RiderNotificationFilterPills;

const styles = StyleSheet.create({
  filterContainer: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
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
