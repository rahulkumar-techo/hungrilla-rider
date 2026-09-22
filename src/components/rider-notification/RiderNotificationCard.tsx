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

function RiderNotificationCardComponent({
  item,
  onPress,
}: RiderNotificationCardProps) {
  const iconConfig = getNotificationIcon(item);
  const isUnread = !item.read;

  return (
    <TouchableOpacity
      style={[
        styles.notificationCard,
        isUnread ? styles.unreadCard : styles.readCard,
      ]}
      onPress={() => onPress(item)}
      activeOpacity={0.75}
    >
      {/* Icon Badge */}
      <View
        style={[
          styles.iconContainer,
          isUnread
            ? { backgroundColor: iconConfig.bg }
            : styles.readIconContainer,
        ]}
      >
        <Ionicons
          name={iconConfig.name}
          size={22}
          color={isUnread ? iconConfig.color : "#94A3B8"}
        />
      </View>

      {/* Text Content */}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text
            style={[styles.cardTitle, isUnread ? styles.unreadTitle : styles.readTitle]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text style={[styles.timeText, !isUnread && styles.readTimeText]}>
            {formatNotificationTime(item.timestamp)}
          </Text>
        </View>

        <Text
          style={[styles.cardMessage, !isUnread && styles.readMessage]}
          numberOfLines={2}
        >
          {item.message}
        </Text>

        {item.description ? (
          <Text
            style={[styles.cardDesc, !isUnread && styles.readDesc]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        ) : null}

        {/* Bottom Tag Badges */}
        <View style={styles.badgeRow}>
          {item.orderId ? (
            <View style={[styles.orderBadge, !isUnread && styles.readOrderBadge]}>
              <Ionicons
                name="document-text-outline"
                size={11}
                color={isUnread ? "#6B7280" : "#94A3B8"}
              />
              <Text
                style={[
                  styles.orderBadgeText,
                  !isUnread && styles.readOrderBadgeText,
                ]}
              >
                {item.orderId}
              </Text>
            </View>
          ) : null}

          {item.priority === "critical" ? (
            <View
              style={[
                styles.priorityBadge,
                !isUnread && styles.readPriorityBadge,
              ]}
            >
              <Text
                style={[
                  styles.priorityText,
                  !isUnread && styles.readPriorityText,
                ]}
              >
                High Priority
              </Text>
            </View>
          ) : null}

          {isUnread ? (
            <View style={styles.unreadDot} />
          ) : (
            <View style={styles.readCheckmark}>
              <Ionicons name="checkmark-done" size={14} color="#94A3B8" />
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export const RiderNotificationCard = React.memo(RiderNotificationCardComponent);
export default RiderNotificationCard;

const styles = StyleSheet.create({
  notificationCard: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  unreadCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E0E7FF",
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary[500],
    ...theme.shadow.sm,
  },
  readCard: {
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    opacity: 0.85,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  readIconContainer: {
    backgroundColor: "#E2E8F0",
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
    flex: 1,
    marginRight: 6,
  },
  unreadTitle: {
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  readTitle: {
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
  },
  timeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
  },
  readTimeText: {
    color: "#94A3B8",
  },
  cardMessage: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#334155",
    lineHeight: 18,
  },
  readMessage: {
    color: "#64748B",
  },
  cardDesc: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
    marginTop: 2,
  },
  readDesc: {
    color: "#94A3B8",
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
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  readOrderBadge: {
    backgroundColor: "#E2E8F0",
  },
  orderBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#475569",
  },
  readOrderBadgeText: {
    color: "#94A3B8",
  },
  priorityBadge: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  readPriorityBadge: {
    backgroundColor: "#E2E8F0",
  },
  priorityText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#EF4444",
  },
  readPriorityText: {
    color: "#94A3B8",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary[500],
    marginLeft: "auto",
  },
  readCheckmark: {
    marginLeft: "auto",
  },
});
