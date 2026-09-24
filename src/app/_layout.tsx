import { Stack, usePathname, useRootNavigationState, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Vibration, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { enableScreens } from "react-native-screens";

// Components
import HungrillaSplash from "@/components/HungrillaSplash";
import InAppNotificationBannerView from "@/components/InAppNotificationBanner";
import { BroadcastFloatingBanner, GlobalPermissionPrompt } from "@/components/common";

// Providers & Stores
import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { useBroadcastStore } from "@/store/broadcast.store";
import { useNotificationStore } from "@/services/push-notification/store";

// Services & Hooks
import { useSocketEvent } from "@/hooks/useSocket";
import { noneTransition } from "@/lib/screenTransitions";
import { flushPendingNotification, pushNotificationService } from "@/services/push-notification";
import soundService from "@/services/sound.service";
import { theme } from "@/themes";
import { useScreenProfiler } from "@/hooks/native-performace/usePerformanceMonitor";

// Global navigation monitor tracking screen transition times in development mode
function NavigationPerformanceMonitor() {
  useScreenProfiler();
  return null;
}

// Keep native splash screen visible while bootstrapping
void SplashScreen.preventAutoHideAsync();
// Native performance animations, screen transitions
enableScreens(true);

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
  const rootNavigationState = useRootNavigationState();
  const isNavigationReady = !!rootNavigationState?.key;

  // ==========================================
  // STATE & SELECTORS
  // ==========================================
  const [customAnimDone, setCustomAnimDone] = useState<boolean>(false);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;

  const broadcast = useBroadcastStore((state) => state.currentModalBroadcast);
  const setBroadcast = useBroadcastStore((state) => state.setModalBroadcast);
  const broadcastOffers = useBroadcastStore((state) => state.broadcastOffers);

  const isRingingRef = useRef(false);

  // Check if user is currently on the Available Orders screen to suppress floating banners
  const isAvailableScreen =
    pathname === "/available" ||
    pathname === "/(tabs)/available" ||
    pathname?.includes("available") ||
    (segments as string[]).includes("available");

  // ==========================================
  // INITIALIZATION & SETUP
  // ==========================================

  // 1. Hydrate user session and set system background color
  useEffect(() => {
    useUserStore.getState().hydrateSession();
    SystemUI.setBackgroundColorAsync(theme.colors.background.primary).catch((e) =>
      console.warn("SystemUI Error: ", e)
    );
  }, []);

  // 2. Initialize core services (Sound, Push Notifications)
  useEffect(() => {
    soundService.load().catch((e) => console.warn("SoundService load failed:", e));
    pushNotificationService.initialize().catch((e) => console.warn("PushNotification init failed:", e));

    return () => {
      pushNotificationService.cleanup();
    };
  }, []);

  // 3. Register push notifications when rider logs in
  useEffect(() => {
    if (isAuthenticated) {
      pushNotificationService.registerForPushNotifications().catch((e) =>
        console.warn("Register push token failed:", e)
      );
    }
  }, [isAuthenticated]);

  // 4. Flush any pending notifications once navigation tree, auth, and session hydration are ready
  // ✅ RESOLVED: Navigation Readiness State (Eliminated arbitrary setTimeout 400ms race condition)
  useEffect(() => {
    if (isHydrated && isAuthenticated && isNavigationReady) {
      flushPendingNotification();
    }
  }, [isHydrated, isAuthenticated, isNavigationReady]);

  // ==========================================
  // AUDIO CONTROLLERS (Single Source of Truth)
  // ==========================================

  const startRinging = useCallback(() => {
    if (isRingingRef.current) return;
    isRingingRef.current = true;
    Vibration.vibrate(400);
    soundService.playLoop("alert");
  }, []);

  const stopRinging = useCallback(() => {
    if (!isRingingRef.current) return;
    isRingingRef.current = false;
    Vibration.cancel();
    soundService.stop("alert");
    soundService.stop("notification");
  }, []);

  // ==========================================
  // P0.4: CENTRAL SOUND LIFECYCLE MANAGER
  // ==========================================

  // Reactive sound playback: Start ringing when offers arrive, stop when 0 offers left
  useEffect(() => {
    if (broadcastOffers.length > 0 && isOnline && AppState.currentState === "active") {
      startRinging();
    } else if (broadcastOffers.length === 0) {
      stopRinging();
    }
  }, [broadcastOffers.length, isOnline, startRinging, stopRinging]);

  // Handle App Background / Foreground transitions to pause/resume sounds
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState.match(/inactive|background/)) {
        stopRinging();
      } else if (nextAppState === "active") {
        if (
          useBroadcastStore.getState().broadcastOffers.length > 0 &&
          useUserStore.getState().user?.isOnline
        ) {
          startRinging();
        }
      }
    });
    return () => sub.remove();
  }, [stopRinging, startRinging]);

  // Global Unmount Cleanup
  useEffect(() => {
    return () => stopRinging();
  }, [stopRinging]);

  // ==========================================
  // SOCKET LISTENERS & ROUTING
  // ==========================================

  // Listen for New Broadcast Offers
  useSocketEvent<BroadcastPayload>("rider:broadcast", (payload) => {
    const currentOnline = useUserStore.getState().user?.isOnline;
    const currentAppState = AppState.currentState;

    if (payload?.order && isAuthenticated && currentOnline) {
      // Add offer to shared Zustand store
      useBroadcastStore.getState().addBroadcastOffer(payload);

      if (currentAppState === "active") {
        startRinging();
      } else {
        // App is MINIMIZED: Show OS notification banner immediately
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

  // Listen for Standard In-App Notifications
  const playStandardNotification = useCallback(() => {
    if (isAuthenticated) {
      soundService.playNotification();
      Vibration.vibrate(300);
    }
  }, [isAuthenticated]);

  useSocketEvent("notification:new", playStandardNotification);
  useSocketEvent("notification", playStandardNotification);

  // ==========================================
  // UI STATE & MODAL MANAGERS
  // ==========================================

  // Prevent global modal from showing if the rider is already on the Available screen
  useEffect(() => {
    if (isAvailableScreen && broadcast) {
      setBroadcast(null);
    }
  }, [isAvailableScreen, broadcast, setBroadcast]);

  // Clean up global state if rider toggles offline
  useEffect(() => {
    if (!isOnline) {
      stopRinging();
      setBroadcast(null);
      useBroadcastStore.getState().clearBroadcastOffers();
      useNotificationStore.getState().dismissInAppBanner();
    }
  }, [isOnline, stopRinging, setBroadcast]);

  // Auto-dismiss the global modal when a single broadcast offer expires
  useEffect(() => {
    if (!broadcast) return;
    const msLeft = broadcast.expiresAt - Date.now();
    const timer = setTimeout(() => {
      setBroadcast(null);
    }, Math.max(0, msLeft));

    return () => clearTimeout(timer);
  }, [broadcast, setBroadcast]);


  // splash screen 
  const dismissNativeSplash = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch (e) {
      console.warn("Splash screen hide error:", e);
    }
  }, []);

  const appReady = isHydrated;

  return (
    <KeyboardProvider>
      <QueryProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <BottomSheetModalProvider>
            <SafeAreaProvider>
              <View style={{ flex: 1, backgroundColor: theme.colors.background.primary }}>
                <StatusBar style="dark" />
                <NavigationPerformanceMonitor />
                <Stack screenOptions={noneTransition}>
                  <Stack.Screen name="index"  />
                  <Stack.Screen name="(auth)" options={{ animation: "fade" }} />
                  <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
                  <Stack.Screen name="support" />
                  <Stack.Screen name="earnings" />
                  <Stack.Screen name="notifications" />
                  <Stack.Screen name="activeOrderDetails" />
                  <Stack.Screen name="mapNavigation" />
                </Stack>

                {/* Non-blocking floating banner on normal screens (Home, Profile, Done, etc.) */}
                {!isAvailableScreen && isOnline && (
                  <BroadcastFloatingBanner
                    onDismiss={stopRinging}
                  />
                )}

                {/* Suppress standard notification banners during a broadcast */}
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