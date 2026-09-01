import { Stack, router } from "expo-router";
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
import BroadcastOrderCard from "@/components/BroadcastOrderCard";
import { useSocketEvent } from "@/hooks/useSocket";
import { api } from "@/api/client";

// Keep native splash screen visible while bootstrapping
void SplashScreen.preventAutoHideAsync();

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
  const [customAnimDone, setCustomAnimDone] = useState<boolean>(false);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;

  const [broadcast, setBroadcast] = useState<BroadcastPayload | null>(null);
  const isRingingRef = useRef(false);

  useEffect(() => {
    useUserStore.getState().hydrateSession();

    SystemUI.setBackgroundColorAsync(theme.colors.background.primary).catch((e) =>
      console.warn("SystemUI Error: ", e)
    );
  }, []);

  useEffect(() => {
    soundService.load().catch((e) => console.warn("SoundService load failed:", e));
  }, []);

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
    if (payload?.order && isAuthenticated && currentOnline) {
      setBroadcast(payload);
      startRinging();
    }
  });

  const activeBroadcast = isOnline ? broadcast : null;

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

  const handleDecline = useCallback(() => {
    stopRinging();
    setBroadcast(null);
  }, [stopRinging]);

  return (
    <KeyboardProvider>
      <QueryProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <BottomSheetModalProvider>
            <SafeAreaProvider>
              <View style={{ flex: 1, backgroundColor: theme.colors.background.primary }}>
                <StatusBar style="dark" />
                <Stack
                  screenOptions={{
                    animation: "slide_from_right",
                    animationDuration: 220,
                    freezeOnBlur: true,
                    headerShown: false,
                    contentStyle: { backgroundColor: theme.colors.background.primary },
                  }}
                >
                  <Stack.Screen name="index" />
                  <Stack.Screen name="(auth)" />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen
                    name="support"
                    options={{
                      animation: "slide_from_right",
                      gestureEnabled: true,
                      gestureDirection: "horizontal",
                    }}
                  />
                  <Stack.Screen
                    name="notifications"
                    options={{
                      animation: "slide_from_right",
                      gestureEnabled: true,
                      gestureDirection: "horizontal",
                    }}
                  />
                  <Stack.Screen
                    name="activeOrderDetails"
                    options={{
                      animation: "slide_from_right",
                      presentation: "card",
                      gestureEnabled: true,
                      gestureDirection: "vertical",
                    }}
                  />
                </Stack>

                <Modal
                  visible={!!activeBroadcast}
                  transparent
                  animationType="fade"
                  statusBarTranslucent
                >
                  <View style={styles.modalBackdrop}>
                    {activeBroadcast && (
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
