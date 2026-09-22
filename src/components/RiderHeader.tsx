import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { theme } from "@/themes";
import { useRiderNotification } from "../hooks/useRiderNotification";

interface Props {
  title: string;
  showBack?: boolean;
  showMenuIcon?: boolean;
  notificationCount?: number;
  onBack?: () => void;
}

export default function RiderHeader({
  title,
  showBack = false,
  showMenuIcon = false,
  notificationCount,
  onBack,
}: Props) {
  const { unreadCount } = useRiderNotification(1, 100);
  const displayCount = notificationCount !== undefined ? notificationCount : unreadCount;

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        {showBack ? (
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={onBack || (() => router.back())}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
        ) : showMenuIcon ? (
          <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="menu-outline" size={24} color="#1F2937" />
          </TouchableOpacity>
        ) : null}
        <Text style={styles.title}>{title}</Text>
      </View>

      <TouchableOpacity
        style={styles.notificationBtn}
        onPress={() => router.push("/notifications" as any)}
        activeOpacity={0.7}
      >
        <Ionicons name="notifications-outline" size={22} color="#1F2937" />
        {displayCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {displayCount > 99 ? "99+" : displayCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBtn: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#EF4444",
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
});
