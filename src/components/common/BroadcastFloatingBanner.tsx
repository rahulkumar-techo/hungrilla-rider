import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router, usePathname, useSegments } from "expo-router";
import { useBroadcastStore } from "@/store/broadcast.store";
import soundService from "@/services/sound.service";
import { theme } from "@/themes";

export interface BroadcastFloatingBannerProps {
  onPressView?: () => void;
  onDismiss?: () => void;
}

export default function BroadcastFloatingBanner({
  onPressView,
  onDismiss,
}: BroadcastFloatingBannerProps) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const segments = useSegments();

  const broadcast = useBroadcastStore((state) => state.currentModalBroadcast);
  const setBroadcast = useBroadcastStore((state) => state.setModalBroadcast);

  const [secondsLeft, setSecondsLeft] = useState<number>(29);

  // Determine current screen context
  const isAvailableScreen =
    pathname === "/available" ||
    pathname === "/(tabs)/available" ||
    pathname?.includes("available") ||
    (segments as string[]).includes("available");

  const isActiveDeliveryScreen =
    pathname?.includes("mapNavigation") ||
    pathname?.includes("activeOrderDetails") ||
    pathname === "/active" ||
    pathname === "/(tabs)/active" ||
    (segments as string[]).includes("active");

  const order = broadcast?.order;
  const orderId = order?.id || (broadcast as any)?.id;
  const riderFee = Number(order?.riderFee ?? 45);
  const distanceKm = order?.offerDistanceKm ?? order?.broadcastRadiusKm ?? broadcast?.radiusKm ?? 2;
  const restaurantName = order?.restaurantName || "Hungrilla Partner";

  const expiresAt =
    broadcast?.expiresAt ||
    (order?.broadcastExpiresAt
      ? typeof order.broadcastExpiresAt === "number"
        ? order.broadcastExpiresAt
        : new Date(order.broadcastExpiresAt).getTime()
      : 0);

  // Loop alert sound while banner is visible, stop on dismiss/expire/unmount
  useEffect(() => {
    if (!orderId || isAvailableScreen) return;
    soundService.playLoop("alert");
    Vibration.vibrate(400);

    return () => {
      soundService.stop("alert");
    };
  }, [orderId, isAvailableScreen]);

  // 1-second countdown interval with last 5s urgent warning
  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);

      // Short urgent warning vibration in final 5 seconds (5, 4, 3, 2, 1)
      if (remaining <= 5 && remaining > 0) {
        Vibration.vibrate(100);
      }

      // Automatically dismiss floating alert and stop sound/vibration when timer hits 0
      if (remaining <= 0) {
        Vibration.cancel();
        soundService.stop("alert");
        soundService.stop("notification");
        if (orderId) {
          useBroadcastStore.getState().removeBroadcastOffer(orderId);
        }
        setBroadcast(null);
        onDismiss?.();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, orderId, setBroadcast, onDismiss]);

  // On Available screen, full broadcast order card is already displayed
  if (isAvailableScreen || !broadcast || !orderId) {
    return null;
  }

  const handlePress = () => {
    Vibration.cancel();
    setBroadcast(null);
    onPressView?.();
    router.push("/(tabs)/available" as any);
  };

  const handleClose = () => {
    Vibration.cancel();
    setBroadcast(null);
    onDismiss?.();
  };

  const topOffset = Math.max(insets.top, 10) + 6;

  // Active delivery / map screen: Ultra-compact non-blocking pill
  if (isActiveDeliveryScreen) {
    return (
      <View style={[styles.compactWrapper, { top: topOffset }]} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.compactContainer}
          activeOpacity={0.9}
          onPress={handlePress}
        >
          <View style={styles.compactIconBadge}>
            <Ionicons name="flash" size={13} color="#FFFFFF" />
          </View>

          <Text style={styles.compactText} numberOfLines={1}>
            New Order • ₹{riderFee} • {distanceKm}km
          </Text>

          <View style={[styles.compactTimerBadge, secondsLeft <= 5 && styles.urgentTimerBadge]}>
            <Text style={[styles.compactTimerText, secondsLeft <= 5 && styles.urgentTimerText]}>
              {secondsLeft}s
            </Text>
          </View>

          <TouchableOpacity style={styles.compactViewBtn} onPress={handlePress}>
            <Text style={styles.compactViewText}>View</Text>
            <Ionicons name="chevron-forward" size={11} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.compactCloseBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={handleClose}
          >
            <Ionicons name="close" size={14} color="#9CA3AF" />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    );
  }

  // Other normal screens (Home, Profile, Done, Earnings, etc.): Small notification-style floating banner
  return (
    <View style={[styles.wrapper, { top: topOffset }]} pointerEvents="box-none">
      <TouchableOpacity
        style={styles.container}
        activeOpacity={0.92}
        onPress={handlePress}
      >
        {/* Delivery Scooter Icon with live green status dot */}
        <View style={styles.iconCircle}>
          <Ionicons name="bicycle" size={22} color="#FFFFFF" />
          <View style={styles.pulseDot} />
        </View>

        {/* Center Content: New delivery • ₹45 • 2 km */}
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.primaryText} numberOfLines={1}>
              New delivery • ₹{riderFee} • {distanceKm} km
            </Text>
          </View>
          <View style={styles.bottomRow}>
            <Text style={styles.subText} numberOfLines={1}>
              {restaurantName}
            </Text>
            <View style={[styles.timerBadge, secondsLeft <= 5 && styles.urgentTimerBadge]}>
              <Ionicons
                name="time-outline"
                size={11}
                color={secondsLeft <= 5 ? "#EF4444" : "#FF6B00"}
              />
              <Text style={[styles.timerText, secondsLeft <= 5 && styles.urgentTimerText]}>
                {secondsLeft}s
              </Text>
            </View>
          </View>
        </View>

        {/* Right: [View] Action Button & Dismiss (X) */}
        <View style={styles.rightGroup}>
          <TouchableOpacity
            style={styles.viewButton}
            activeOpacity={0.8}
            onPress={handlePress}
          >
            <Text style={styles.viewButtonText}>View</Text>
            <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dismissButton}
            hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            onPress={handleClose}
          >
            <Ionicons name="close" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  // Normal screen floating banner styles
  wrapper: {
    position: "absolute",
    left: 12,
    right: 12,
    zIndex: 999999,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: "#FF6B00",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    position: "relative",
  },
  pulseDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22C55E",
    borderWidth: 1.5,
    borderColor: "#111827",
  },
  content: {
    flex: 1,
    marginRight: 8,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  primaryText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  subText: {
    fontSize: 11.5,
    fontFamily: theme.typography.family.regular,
    color: "#9CA3AF",
    flexShrink: 1,
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF5ED",
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 6,
    gap: 3,
  },
  timerText: {
    fontSize: 10.5,
    fontFamily: theme.typography.family.bold,
    color: "#FF6B00",
  },
  urgentTimerBadge: {
    backgroundColor: "#FEE2E2",
  },
  urgentTimerText: {
    color: "#EF4444",
  },
  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 3,
  },
  viewButtonText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  dismissButton: {
    padding: 4,
    marginLeft: 2,
  },

  // Active delivery / map compact pill styles
  compactWrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 999999,
  },
  compactContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1.2,
    borderColor: "#FF6B00",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
    gap: 8,
  },
  compactIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FF6B00",
    justifyContent: "center",
    alignItems: "center",
  },
  compactText: {
    flex: 1,
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  compactTimerBadge: {
    backgroundColor: "#FFF5ED",
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 8,
  },
  compactTimerText: {
    fontSize: 10.5,
    fontFamily: theme.typography.family.bold,
    color: "#FF6B00",
  },
  compactViewBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF6B00",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 2,
  },
  compactViewText: {
    fontSize: 11.5,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  compactCloseBtn: {
    padding: 2,
  },
});
