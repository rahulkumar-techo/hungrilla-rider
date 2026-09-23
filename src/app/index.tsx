import { useUserStore } from "@/store/user.store";
import { useNotificationStore } from "@/services/push-notification/store";
import { theme } from "@/themes";
import { Redirect } from "expo-router";
import * as Notifications from "expo-notifications";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#208AEF";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  // Read notification context from all potential cold boot sources
  const pendingNotification = useNotificationStore((state) => state.pendingNotification);
  const lastResponse = Notifications.useLastNotificationResponse();
  const immediateResponse = Notifications.getLastNotificationResponse();

  // GATE 1: Boot / hydration
  if (!isHydrated) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  // GATE 2: Auth
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // GATE 3: Direct Initial Notification Target (Eliminates Home screen flash on tap)
  const notificationData =
    (pendingNotification?.data as any) ||
    (lastResponse?.notification?.request?.content?.data as any) ||
    (immediateResponse?.notification?.request?.content?.data as any);

  if (notificationData) {
    // Clear pending notification now that it's consumed directly at root redirect
    if (pendingNotification) {
      useNotificationStore.getState().clearPendingNotification();
    }

    if (
      notificationData.type === "order_broadcast" ||
      notificationData.type === "broadcast_offer" ||
      notificationData.type === "broadcast" ||
      notificationData.type === "rider:broadcast" ||
      notificationData.screen === "available"
    ) {
      return <Redirect href="/(tabs)/available" />;
    }

    if (notificationData.orderId && notificationData.type !== "order_broadcast") {
      return (
        <Redirect
          href={{
            pathname: "/activeOrderDetails",
            params: { orderId: notificationData.orderId },
          } as any}
        />
      );
    }

    if (
      notificationData.type === "order" ||
      notificationData.type === "order_assigned" ||
      notificationData.screen === "active"
    ) {
      return <Redirect href="/(tabs)/active" />;
    }

    if (
      notificationData.type === "payout" ||
      notificationData.type === "earnings" ||
      notificationData.screen === "done"
    ) {
      return <Redirect href="/(tabs)/done" />;
    }

    if (notificationData.screen === "notifications" || notificationData.type === "notification") {
      return <Redirect href="/notifications" />;
    }
  }

  // GATE 4: Rider Home (Standard cold boot without notification tap)
  return <Redirect href="/(tabs)/home" />;
}

const styles = StyleSheet.create({
  centerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
});

