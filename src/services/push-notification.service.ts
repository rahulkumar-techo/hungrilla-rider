import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import * as Application from "expo-application";
import * as TaskManager from "expo-task-manager";
import Constants from "expo-constants";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { driverApi } from "@/api/driver.api";
import { useBroadcastStore } from "@/store/broadcast.store";

const PUSH_TOKEN_STORAGE_KEY = "hungrilla_rider_push_token";
const BACKGROUND_NOTIFICATION_TASK = "BACKGROUND-NOTIFICATION-TASK";

// Define headless background notification task (Expo TaskManager)
TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async ({ data, error, executionInfo }: any) => {
  if (error) {
    console.warn("❌ [PushNotificationService] Background task error:", error);
    return;
  }
  console.log("🔔 [PushNotificationService] 📦 BACKGROUND/MINIMIZED NOTIFICATION RECEIVED:", {
    data,
    executionInfo,
  });

  // If received a data-only payload in background, ensure a local alert/banner is displayed in status bar
  if (data) {
    const rawData = data?.notification?.data || data?.data || data;
    const title = data?.notification?.title || rawData?.title || "Hungrilla Rider Alert 🛵";
    const body = data?.notification?.body || rawData?.body || rawData?.message || "New broadcast order or delivery update available!";

    // If native OS did not automatically render a title (data-only payload), schedule local notification
    if (!data?.notification?.title && (rawData?.type || rawData?.orderId || rawData?.message || rawData?.title)) {
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            data: rawData,
            sound: "default",
            priority: Notifications.AndroidNotificationPriority.MAX,
            ...(Platform.OS === "android" ? { channelId: "orders" } : {}),
          },
          trigger: null,
        });
      } catch (scheduleErr) {
        console.warn("⚠️ [PushNotificationService] Failed to schedule background local alert:", scheduleErr);
      }
    }
  }
});

// Configure default notification presentation behavior in foreground (Expo v57)
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification?.request?.content?.data as NotificationPayloadData | undefined;

    // Check if incoming notification is for a broadcast offer or order
    const isBroadcastOrOrder =
      data?.type === "broadcast" ||
      data?.type === "broadcast_offer" ||
      data?.type === "order_broadcast" ||
      data?.type === "rider:broadcast" ||
      data?.type === "order";

    // When app is OPEN in foreground, suppress OS push notification banner & sound
    // because in-app Socket.IO and BroadcastOrderCard modal handle it directly.
    if (isBroadcastOrOrder) {
      return {
        shouldShowAlert: false,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: false,
        shouldShowList: false,
      };
    }

    // For other system alerts (payout, penalty, etc.), show banner normally
    return {
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    };
  },
});

export interface NotificationPayloadData {
  orderId?: string;
  type?: "order" | "broadcast" | "broadcast_offer" | "payout" | "penalty" | "system" | string;
  screen?: string;
  url?: string;
  [key: string]: any;
}

class PushNotificationService {
  private notificationListener: Notifications.EventSubscription | null = null;
  private responseListener: Notifications.EventSubscription | null = null;
  private cachedToken: string | null = null;
  private isInitialized = false;

  /**
   * Initializes notification channels (Android) and foreground/background listeners.
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    this.isInitialized = true;

    console.log("🔔 [PushNotificationService] Initializing Push Notification Service...");
    await this.setupNotificationChannels();
    this.attachNotificationListeners();
    this.handleInitialNotification();
    await this.registerBackgroundTask();
  }

  /**
   * Registers headless background notification handler with Expo TaskManager.
   */
  private async registerBackgroundTask(): Promise<void> {
    try {
      const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_NOTIFICATION_TASK);
      if (!isRegistered) {
        await Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
        console.log("✅ [PushNotificationService] Background notification task registered successfully.");
      }
    } catch (error) {
      console.warn("⚠️ [PushNotificationService] Background task registration skipped or not supported:", error);
    }
  }

  /**
   * Sets up high-priority Android notification channels.
   */
  private async setupNotificationChannels(): Promise<void> {
    if (Platform.OS !== "android") return;

    try {
      // 1. Default general notifications channel
      await Notifications.setNotificationChannelAsync("default", {
        name: "General Notifications",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#10B981",
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });

      // 2. High priority orders & delivery assignments channel
      await Notifications.setNotificationChannelAsync("orders", {
        name: "Orders & Delivery Alerts",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: "#059669",
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });

      // 3. Urgent safety & dispatch alerts channel
      await Notifications.setNotificationChannelAsync("emergency", {
        name: "Emergency & Dispatch Alerts",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 1000, 500, 1000],
        lightColor: "#EF4444",
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });
      console.log("✅ [PushNotificationService] Android notification channels configured.");
    } catch (error) {
      console.warn("[PushNotificationService] Failed to set up Android notification channels:", error);
    }
  }

  /**
   * Requests push notification permissions, retrieves Expo Push Token, and registers it with the backend API.
   * @param forceReRegister If true, bypasses local cache and re-sends token to backend.
   */
  public async registerForPushNotifications(forceReRegister = false): Promise<string | null> {
    console.log("🔔 [PushNotificationService] Checking device and permissions for push notifications...");

    if (!Device.isDevice) {
      console.log("⚠️ [PushNotificationService] Push notifications require a physical device (running on simulator/emulator).");
      return null;
    }

    try {
      // 1. Check & Request Permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      console.log("🔔 [PushNotificationService] Existing notification permission status:", existingStatus);

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
        console.log("🔔 [PushNotificationService] Requested notification permission status:", finalStatus);
      }

      if (finalStatus !== "granted") {
        console.warn("❌ [PushNotificationService] Notification permission not granted by user.");
        return null;
      }

      // 2. Retrieve EAS Project ID
      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ??
        Constants?.easConfig?.projectId ??
        "1995b423-3210-4e85-93cb-209a8a97c882";

      // 3. Obtain Expo Push Token
      let pushToken: string | null = null;
      try {
        const tokenResult = await Notifications.getExpoPushTokenAsync({
          projectId,
        });
        pushToken = tokenResult.data;
      } catch (tokenErr: any) {
        const errMsg = tokenErr?.message || "";
        if (errMsg.includes("FirebaseApp is not initialized") || errMsg.includes("Firebase Messaging")) {
          console.warn(
            "[PushNotificationService] Native Firebase is not initialized in this build yet. " +
            "Ensure google-services.json is present in android/app and rebuild the native app using 'npx expo run:android' or EAS Build."
          );
        } else {
          console.warn("❌ [PushNotificationService] Failed to obtain Expo push token:", errMsg);
        }
        return null;
      }

      if (!pushToken) {
        console.warn("❌ [PushNotificationService] Could not retrieve Expo push token.");
        return null;
      }

      this.cachedToken = pushToken;

      const appVersion = Application.nativeApplicationVersion || Constants?.expoConfig?.version || "1.0.0";
      const deviceType = Platform.OS as "android" | "ios";

      // Highlight Expo Push Token in logs (Development / Debugger mode only)
      if (__DEV__) {
        console.log("══════════════════════════════════════════════════════════════");
        console.log("🚀 [EXPO PUSH NOTIFICATION TOKEN / ID]:", pushToken);
        console.log("📱 Device Type:", deviceType);
        console.log("📦 App Version:", appVersion);
        console.log("🆔 EAS Project ID:", projectId);
        console.log("══════════════════════════════════════════════════════════════");
      }

      // 4. Send token to backend if changed or forced
      const lastSavedToken = await AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY);
      if (lastSavedToken !== pushToken || forceReRegister) {
        try {
          console.log("📡 [PushNotificationService] Registering token with backend POST /api/notifications/register-token...");
          const payload = {
            token: pushToken,
            deviceType,
            platform: deviceType,
            appVersion,
          };
          const res = await driverApi.registerPushToken(payload);
          await AsyncStorage.setItem(PUSH_TOKEN_STORAGE_KEY, pushToken);
          console.log("✅ [PushNotificationService] Registered push token with backend successfully:", res);
        } catch (apiErr) {
          console.warn("⚠️ [PushNotificationService] Failed to sync push token with backend:", apiErr);
        }
      } else {
        console.log("ℹ️ [PushNotificationService] Push token already synced with backend (matches cached storage).");
      }

      return pushToken;
    } catch (error: any) {
      console.warn("❌ [PushNotificationService] Notification registration skipped:", error?.message || error);
      return null;
    }
  }

  /**
   * Attaches foreground received and background response tap listeners.
   */
  private attachNotificationListeners(): void {
    // 1. Foreground Notification Received Listener
    this.notificationListener = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification.request.content.data as NotificationPayloadData;
      console.log("🔔 [PushNotificationService] 📩 INCOMING NOTIFICATION RECEIVED (Foreground):", {
        id: notification.request.identifier,
        title: notification.request.content.title,
        body: notification.request.content.body,
        data,
      });
    });

    // 2. User Notification Tap / Response Listener
    this.responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationPayloadData;
      console.log("👆 [PushNotificationService] NOTIFICATION TAPPED / OPENED BY USER:", {
        actionIdentifier: response.actionIdentifier,
        data,
        title: response.notification.request.content.title,
      });
      this.handleNotificationNavigation(data);
    });
  }

  /**
   * Handles notification response when app is opened from a killed state.
   */
  private handleInitialNotification(): void {
    try {
      const lastResponse = Notifications.getLastNotificationResponse();
      if (lastResponse) {
        const data = lastResponse.notification.request.content.data as NotificationPayloadData;
        console.log("🎯 [PushNotificationService] Cold App Launch from notification tap:", data);
        this.handleNotificationNavigation(data);
      }
    } catch (e) {
      console.warn("[PushNotificationService] Failed to check initial notification:", e);
    }
  }

  /**
   * Navigates rider to the relevant screen based on payload data.
   */
  public handleNotificationNavigation(data?: NotificationPayloadData): void {
    if (!data) return;

    // 1. Broadcast Offers -> Available Orders Screen
    if (
      data.type === "order_broadcast" ||
      data.type === "broadcast_offer" ||
      data.type === "broadcast" ||
      data.type === "rider:broadcast" ||
      data.screen === "available"
    ) {
      if (data.orderId) {
        useBroadcastStore.getState().undecline(data.orderId);
      }
      router.push("/(tabs)/available" as any);
      return;
    }

    // 2. Active assigned order with direct ID
    if (data.orderId) {
      router.push({
        pathname: "/activeOrderDetails" as any,
        params: { orderId: data.orderId },
      });
      return;
    }

    // 3. Fallbacks
    if (data.type === "order" || data.screen === "active") {
      router.push("/(tabs)/active" as any);
      return;
    }

    if (data.type === "payout" || data.type === "earnings" || data.screen === "earnings" || data.screen === "done") {
      router.push("/(tabs)/done" as any);
      return;
    }

    if (data.screen === "notifications" || data.type === "system" || data.type === "notification") {
      router.push("/notifications" as any);
      return;
    }

    if (data.url) {
      router.push(data.url as any);
    }
  }

  /**
   * Schedules a local notification for testing or in-app alerts.
   */
  public async scheduleLocalNotification(
    title: string,
    body: string,
    data: NotificationPayloadData = {},
    channelId: "default" | "orders" | "emergency" = "orders",
    seconds = 1
  ): Promise<string> {
    console.log("🔔 [PushNotificationService] Scheduling local notification:", { title, body, data, channelId, seconds });
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: "default",
        priority: Notifications.AndroidNotificationPriority.MAX,
        ...(Platform.OS === "android" ? { channelId } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, seconds),
      },
    });
  }

  /**
   * Helper to test background notification delivery.
   * Call this, then minimize the app to verify if notification pops up.
   */
  public async testBackgroundNotification(delaySeconds = 5): Promise<void> {
    console.log(`⏱️ [PushNotificationService] Test notification scheduled in ${delaySeconds}s. MINIMIZE THE APP NOW TO TEST!`);
    await this.scheduleLocalNotification(
      "🛵 [TEST] Broadcast Order Alert",
      "Order #TEST-889 • ₹150.00 • Tap to accept broadcast",
      { orderId: "TEST-ORDER-123", type: "broadcast", screen: "available" },
      "orders",
      delaySeconds
    );
  }

  /**
   * Returns current cached push token.
   */
  public getCachedToken(): string | null {
    return this.cachedToken;
  }

  /**
   * Cleans up notification listeners on app unmount.
   */
  public cleanup(): void {
    if (this.notificationListener) {
      this.notificationListener.remove();
      this.notificationListener = null;
    }
    if (this.responseListener) {
      this.responseListener.remove();
      this.responseListener = null;
    }
    this.isInitialized = false;
  }
}

export const pushNotificationService = new PushNotificationService();
export default pushNotificationService;
