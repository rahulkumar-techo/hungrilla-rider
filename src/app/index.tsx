import { useUserStore } from "@/store/user.store";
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
  const lastResponse = Notifications.useLastNotificationResponse();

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

  // GATE 3: Check Initial Notification response (Cold Launch direct redirect)
  if (lastResponse) {
    const data = lastResponse.notification?.request?.content?.data as any;
    if (
      data?.type === "order_broadcast" ||
      data?.type === "broadcast_offer" ||
      data?.type === "broadcast" ||
      data?.type === "rider:broadcast" ||
      data?.screen === "available"
    ) {
      return <Redirect href="/(tabs)/available" />;
    }
    if (data?.orderId && data?.type !== "order_broadcast") {
      return (
        <Redirect
          href={{
            pathname: "/activeOrderDetails",
            params: { orderId: data.orderId },
          } as any}
        />
      );
    }
    if (data?.type === "order" || data?.screen === "active") {
      return <Redirect href="/(tabs)/active" />;
    }
    if (data?.type === "payout" || data?.type === "earnings" || data?.screen === "done") {
      return <Redirect href="/(tabs)/done" />;
    }
    if (data?.screen === "notifications" || data?.type === "notification") {
      return <Redirect href="/notifications" />;
    }
  }

  // GATE 4: Rider Home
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

