import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useNotificationStore } from "@/services/push-notification/store";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";

export default function InAppNotificationBannerView() {
  const insets = useSafeAreaInsets();
  const banner = useNotificationStore((state) => state.inAppBanner);
  const dismiss = useNotificationStore((state) => state.dismissInAppBanner);
  const isOnline = useUserStore((state) => state.user?.isOnline ?? false);

  if (!banner || !isOnline) return null;

  const handlePress = () => {
    const orderId = banner.orderId;
    dismiss();

    if (banner.screen === "activeOrderDetails" && orderId) {
      router.push({
        pathname: "/activeOrderDetails" as any,
        params: { orderId },
      });
    } else if (banner.screen === "done") {
      router.push("/(tabs)/done" as any);
    } else {
      if (orderId) {
        useNotificationStore.getState().setHighlightOrderId(orderId);
      }
      router.push("/(tabs)/available" as any);
    }
  };

  return (
    <View style={[styles.container, { top: Math.max(insets.top, 10) + 6 }]}>
      <TouchableOpacity
        activeOpacity={0.92}
        style={styles.card}
        onPress={handlePress}
      >
        <View style={styles.iconContainer}>
          <Ionicons
            name={banner.type === "payout" ? "cash" : "bicycle"}
            size={22}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {banner.title}
          </Text>
          <Text style={styles.body} numberOfLines={2}>
            {banner.body}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={dismiss}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close" size={18} color="#9CA3AF" />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 14,
    right: 14,
    zIndex: 99999,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...theme.shadow.md,
    borderWidth: 1,
    borderColor: "#374151",
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  body: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#D1D5DB",
    lineHeight: 16,
  },
  closeButton: {
    padding: 4,
    marginLeft: 8,
  },
});
