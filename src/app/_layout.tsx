import { Stack, router, usePathname, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, Modal, Vibration, AppState, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";

import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { KeyboardProvider } from "react-native-keyboard-controller";
import HungrillaSplash from "@/components/HungrillaSplash";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";

import { theme } from "@/themes";
import soundService from "@/services/sound.service";
import pushNotificationService from "@/services/push-notification.service";
import BroadcastOrderCard from "@/components/BroadcastOrderCard";
import { useSocketEvent } from "@/hooks/useSocket";
import { api } from "@/api/client";
import { screenTransition } from "@/lib/screenTransitions";
import { enableScreens } from 'react-native-screens';
import { useBroadcastStore } from "@/store/broadcast.store";

// Keep native splash screen visible while bootstrapping
void SplashScreen.preventAutoHideAsync();
  //native performace Animations , screen transitions 
  enableScreens(true); // Call this before the app renders

type BroadcastOrder = {
  id: string;
  orderStatus: string;
  restaurantId: string;
  deliveryAddress: string;
  pinCode: string;
  totalAmount: number;
  paymentMethod: string;
  broadcastExpiresAt: number;
  broadcastRadiusKm: number;
  offerDistanceKm?: number;
  offerRadiusKm?: number;
};

type BroadcastPayload = {
  order: BroadcastOrder;
  expiresAt: number;
  radiusKm: number;
};

const VIBRATION_PATTERN = [500, 500];

export default function RootLayout() {
  const pathname = usePathname();
  const segments = useSegments();

  const [customAnimDone, setCustomAnimDone] = useState<boolean>(false);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;

  const [broadcast, setBroadcast] = useState<BroadcastPayload | null>(null);
  const isRingingRef = useRef(false);

  // Check if user is currently on the Available Orders screen
  const isAvailableScreen =
    pathname === "/available" ||
    pathname === "/(tabs)/available" ||
    pathname?.includes("available") ||
    (segments as string[]).includes("available");

  useEffect(() => {
    useUserStore.getState().hydrateSession();

    SystemUI.setBackgroundColorAsync(theme.colors.background.primary).catch((e) =>
      console.warn("SystemUI Error: ", e)
    );
  }, []);

  useEffect(() => {
    soundService.load().catch((e) => console.warn("SoundService load failed:", e));
    pushNotificationService.initialize().catch((e) => console.warn("PushNotification initialize failed:", e));

    return () => {
      pushNotificationService.cleanup();
    };
  }, []);

  // Register push notifications token when rider is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      pushNotificationService.registerForPushNotifications().catch((e) =>
        console.warn("Register push token failed:", e)
      );
    }
  }, [isAuthenticated]);

  const appReady = isHydrated;

  const dismissNativeSplash = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const stopRinging = useCallback(() => {
    if (!isRingingRef.current) return;
    isRingingRef.current = false;
    Vibration.cancel();
    soundService.stop("alert");
    soundService.stop("notification");
  }, []);

  const startRinging = useCallback(() => {
    isRingingRef.current = true;
    Vibration.vibrate(VIBRATION_PATTERN, true);
    soundService.playLoop("alert");
  }, []);

  // Listen to incoming broadcast offers (only when authenticated and online)
  useSocketEvent<BroadcastPayload>("rider:broadcast", (payload) => {
    const currentOnline = useUserStore.getState().user?.isOnline;
    const orderId = payload?.order?.id;
    const currentAppState = AppState.currentState;

    console.log("📡 [Socket rider:broadcast] Event Received:", {
      appState: currentAppState,
      isOnline: currentOnline,
      isAuthenticated,
      orderId,
      payload,
    });

    if (orderId && useBroadcastStore.getState().isDeclined(orderId)) {
      console.log("ℹ️ [Socket rider:broadcast] Order was already declined, ignoring:", orderId);
      return;
    }

    if (payload?.order && isAuthenticated && currentOnline) {
      if (currentAppState === "active") {
        // App is open in foreground: Show in-app broadcast modal and ring
        setBroadcast(payload);
        startRinging();
      } else {
        // App is MINIMIZED / BACKGROUND: Show OS notification banner immediately
        console.log("📲 [Socket rider:broadcast] App is in background/minimized. Triggering local push notification!");
        pushNotificationService.scheduleLocalNotification(
          "🛵 New Delivery Broadcast!",
          `Order #${payload.order.id.slice(-6).toUpperCase()} • ₹${payload.order.totalAmount} • Tap to view`,
          {
            orderId: payload.order.id,
            type: "broadcast",
            screen: "available",
          },
          "orders",
          1
        );
      }
    }
  });

  // Only display global broadcast modal when online and NOT on the Available screen
  const activeBroadcast = isOnline ? broadcast : null;
  const showGlobalBroadcastModal = !!activeBroadcast && !isAvailableScreen;

  // Ensure global modal state is cleared immediately when navigating to Available screen
  useEffect(() => {
    if (isAvailableScreen && broadcast) {
      setBroadcast(null);
    }
  }, [isAvailableScreen, broadcast]);

  // If rider toggles to offline, stop ringing
  useEffect(() => {
    if (!isOnline && isRingingRef.current) {
      stopRinging();
    }
  }, [isOnline, stopRinging]);

  
  // <================Listen to incoming in-app notifications===================>
  useSocketEvent("notification:new", () => {
    if (isAuthenticated) {
      soundService.playNotification();
      Vibration.vibrate(300);
    }
  });

  useSocketEvent("notification", () => {
    if (isAuthenticated) {
      soundService.playNotification();
      Vibration.vibrate(300);
    }
  });

  // Auto-stop ringing and dismiss modal when broadcast offer expires
  useEffect(() => {
    if (!broadcast) return;
    const msLeft = broadcast.expiresAt - Date.now();
    const timer = setTimeout(() => {
      stopRinging();
      setBroadcast(null);
    }, Math.max(0, msLeft));

    return () => clearTimeout(timer);
  }, [broadcast, stopRinging]);

  // Stop ringing if app is backgrounded
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active" && isRingingRef.current) {
        stopRinging();
      }
    });
    return () => sub.remove();
  }, [stopRinging]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopRinging();
  }, [stopRinging]);

  const handleAccept = useCallback(
    async (orderId: string) => {
      stopRinging();
      const acceptedOrder = broadcast?.order;
      try {
        await api.post(`/orders/${orderId}/accept-broadcast`);
        setBroadcast(null);
        router.push({
          pathname: "/activeOrderDetails" as any,
          params: {
            orderId,
            orderData: acceptedOrder ? JSON.stringify(acceptedOrder) : undefined,
          },
        });
      } catch {
        setBroadcast(null);
      }
    },
    [broadcast?.order, stopRinging]
  );

  const handleDecline = useCallback(
    (orderId?: string) => {
      stopRinging();
      const id = orderId || broadcast?.order?.id;
      if (id) {
        useBroadcastStore.getState().declineBroadcast(id);
      }
      setBroadcast(null);
    },
    [broadcast?.order?.id, stopRinging]
  );

  return (
    <KeyboardProvider>
      <QueryProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <BottomSheetModalProvider>
            <SafeAreaProvider>
              <View style={{ flex: 1, backgroundColor: theme.colors.background.primary }}>
                <StatusBar style="dark" />
                <Stack screenOptions={screenTransition}>
                  <Stack.Screen name="index" />
                  <Stack.Screen name="(auth)" />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="support" />
                  <Stack.Screen name="notifications" />
                  <Stack.Screen name="activeOrderDetails" />
                  <Stack.Screen name="mapNavigation" />
                </Stack>

                <Modal
                  visible={showGlobalBroadcastModal}
                  transparent
                  animationType="fade"
                  statusBarTranslucent
                >
                  <View style={styles.modalBackdrop}>
                    {showGlobalBroadcastModal && activeBroadcast && (
                      <BroadcastOrderCard
                        data={activeBroadcast}
                        onAccept={handleAccept}
                        onDecline={handleDecline}
                      />
                    )}
                  </View>
                </Modal>

                {!customAnimDone && (
                  <HungrillaSplash
                    isAppReady={appReady}
                    onReadyToDisplay={dismissNativeSplash}
                    onAnimationComplete={() => setCustomAnimDone(true)}
                  />
                )}
              </View>
            </SafeAreaProvider>
          </BottomSheetModalProvider>
        </GestureHandlerRootView>
      </QueryProvider>
    </KeyboardProvider>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
});
