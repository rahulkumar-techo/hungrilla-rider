import { Stack, usePathname, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Vibration, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import HungrillaSplash from "@/components/HungrillaSplash";
import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { KeyboardProvider } from "react-native-keyboard-controller";

import InAppNotificationBannerView from "@/components/InAppNotificationBanner";
import {
  BroadcastFloatingBanner,
  GlobalPermissionPrompt,
} from "@/components/common";
import { useSocketEvent } from "@/hooks/useSocket";
import { screenTransition } from "@/lib/screenTransitions";
import { flushPendingNotification, pushNotificationService } from "@/services/push-notification";
import { useNotificationStore } from "@/services/push-notification/store";
import soundService from "@/services/sound.service";
import { useBroadcastStore } from "@/store/broadcast.store";
import { theme } from "@/themes";
import { enableScreens } from 'react-native-screens';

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

export default function RootLayout() {
  const pathname = usePathname();
  const segments = useSegments();

  const [customAnimDone, setCustomAnimDone] = useState<boolean>(false);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;

  const broadcast = useBroadcastStore((state) => state.currentModalBroadcast);
  const setBroadcast = useBroadcastStore((state) => state.setModalBroadcast);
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

  // Flush any pending notifications queued during cold boot once auth session is hydrated
  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      flushPendingNotification();
    }
  }, [isHydrated, isAuthenticated]);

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

  const playInitialBroadcastAlert = useCallback(() => {
    isRingingRef.current = true;
    Vibration.vibrate(400);
    soundService.playAlert();
  }, []);

  // Listen to incoming broadcast offers (only when authenticated and online)
  useSocketEvent<BroadcastPayload>("rider:broadcast", (payload) => {
    const currentOnline = useUserStore.getState().user?.isOnline;
    const currentAppState = AppState.currentState;

    if (payload?.order && isAuthenticated && currentOnline) {
      // Add offer to shared Zustand store
      useBroadcastStore.getState().addBroadcastOffer(payload);

      if (currentAppState === "active") {
        playInitialBroadcastAlert();
      } else {
        // App is MINIMIZED / BACKGROUND: Show OS notification banner immediately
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

  // Ensure global modal state is cleared immediately when navigating to Available screen
  useEffect(() => {
    if (isAvailableScreen && broadcast) {
      setBroadcast(null);
    }
  }, [isAvailableScreen, broadcast, setBroadcast]);

  // If rider toggles to offline, stop ringing and purge broadcast offers and banners
  useEffect(() => {
    if (!isOnline) {
      if (isRingingRef.current) {
        stopRinging();
      }
      setBroadcast(null);
      useBroadcastStore.getState().clearBroadcastOffers();
      useNotificationStore.getState().dismissInAppBanner();
    }
  }, [isOnline, stopRinging, setBroadcast]);

  // Listen to incoming in-app notifications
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
  }, [broadcast, stopRinging, setBroadcast]);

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
                  <Stack.Screen name="earnings" />
                  <Stack.Screen name="notifications" />
                  <Stack.Screen name="activeOrderDetails" />
                  <Stack.Screen name="mapNavigation" />
                </Stack>

                {/* Non-blocking floating banner on normal screens (Home, Profile, Done, etc.) */}
                {!isAvailableScreen && isOnline && (
                  <BroadcastFloatingBanner
                  onPressView={stopRinging}
                  onDismiss={stopRinging}
                  />
                )}
                {/* don't display notification when order broadcast */}
                {!broadcast && <InAppNotificationBannerView />}

                {customAnimDone && <GlobalPermissionPrompt />}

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
