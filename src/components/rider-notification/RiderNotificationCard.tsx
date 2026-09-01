import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { RiderNotificationItem } from "../../api/rider-api.type";
import {
  formatNotificationTime,
  getNotificationIcon,
} from "../../rider.utils";

interface RiderNotificationCardProps {
  item: RiderNotificationItem;
  onPress: (item: RiderNotificationItem) => void;
}

export default function RiderNotificationCard({
  item,
  onPress,
}: RiderNotificationCardProps) {
  const iconConfig = getNotificationIcon(item);
  const isUnread = !item.read;

  return (
    <TouchableOpacity
      style={[styles.notificationCard, isUnread && styles.unreadCard]}
      onPress={() => onPress(item)}
      activeOpacity={0.75}
    >
      {/* Icon Badge */}
      <View
        style={[styles.iconContainer, { backgroundColor: iconConfig.bg }]}
      >
        <Ionicons
          name={iconConfig.name}
          size={22}
          color={iconConfig.color}
        />
      </View>

      {/* Text Content */}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text
            style={[styles.cardTitle, isUnread && styles.unreadTitle]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text style={styles.timeText}>
            {formatNotificationTime(item.timestamp)}
          </Text>
        </View>

        <Text style={styles.cardMessage} numberOfLines={2}>
          {item.message}
        </Text>

        {item.description ? (
          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}

        {/* Bottom Tag Badges */}
        <View style={styles.badgeRow}>
          {item.orderId ? (
            <View style={styles.orderBadge}>
              <Ionicons
                name="document-text-outline"
                size={11}
                color="#6B7280"
              />
              <Text style={styles.orderBadgeText}>{item.orderId}</Text>
            </View>
          ) : null}

          {item.priority === "critical" ? (
            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>High Priority</Text>
            </View>
          ) : null}

          {isUnread && <View style={styles.unreadDot} />}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  notificationCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
  },
  unreadCard: {
    backgroundColor: "#FCFDFE",
    borderColor: "#E0E7FF",
    borderLeftWidth: 3.5,
    borderLeftColor: theme.colors.primary[500],
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    flex: 1,
    gap: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: "#374151",
    flex: 1,
    marginRight: 6,
  },
  unreadTitle: {
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  timeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#9CA3AF",
  },
  cardMessage: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
    lineHeight: 18,
  },
  cardDesc: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  orderBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  orderBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  priorityBadge: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#EF4444",
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: theme.colors.primary[500],
    marginLeft: "auto",
  },
});
