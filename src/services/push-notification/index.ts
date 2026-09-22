import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import * as Application from "expo-application";
import * as TaskManager from "expo-task-manager";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { driverApi } from "@/api/driver.api";
import { handleNotification } from "./router";
import { StandardNotificationData } from "./types";
import { validateNotificationPayload } from "./validation";

export * from "./types";
export * from "./validation";
export * from "./deduplication";
export * from "./store";
export * from "./handlers";
export * from "./router";

const PUSH_TOKEN_STORAGE_KEY = "hungrilla_rider_push_token";
const BACKGROUND_NOTIFICATION_TASK = "BACKGROUND-NOTIFICATION-TASK";

// 1. Define headless background notification task (Expo TaskManager)
TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async ({ data, error, executionInfo }: any) => {
  if (error) {
    console.warn("❌ [PushNotificationService] Background task error:", error);
    return;
  }

  if (data) {
    const rawData = data?.notification?.data || data?.data || data;
    const title = data?.notification?.title || rawData?.title || "Hungrilla Rider Alert 🛵";
    const body = data?.notification?.body || rawData?.body || rawData?.message || "New broadcast order or delivery update available!";

    // Sync notification event into store & cache
    handleNotification(rawData, false, title, body);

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

// 2. Configure default notification presentation behavior in foreground (Expo v57)
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const content = notification?.request?.content;
    const rawData = content?.data;

    // Validate payload to accurately check notification type even if data is stringified/nested
    const validated = validateNotificationPayload(rawData);

    // Process notification event immediately
    handleNotification(rawData, false, content?.title, content?.body);

    const isBroadcastOrOrder =
      validated?.type === "broadcast" ||
      validated?.type === "broadcast_offer" ||
      validated?.type === "order_broadcast" ||
      validated?.type === "rider:broadcast" ||
      validated?.type === "order" ||
      validated?.type === "order_assigned";

    // When app is OPEN in foreground, suppress OS push notification banner
    // because in-app modal / in-app toast handles it directly
    if (isBroadcastOrOrder) {
      return {
        shouldShowBanner: false,
        shouldShowList: false,
        shouldPlaySound: false,
        shouldSetBadge: false,
      };
    }

    // For other alerts, show status banner normally
    return {
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    };
  },
});

export class PushNotificationService {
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
    } catch (error) {
      console.warn("[PushNotificationService] Failed to set up Android notification channels:", error);
    }
  }

  /**
   * Requests push notification permissions, retrieves Expo Push Token, and registers it with the backend API.
   * @param forceReRegister If true, bypasses local cache and re-sends token to backend.
   */
  public async registerForPushNotifications(forceReRegister = false): Promise<string | null> {
    if (!Device.isDevice) {
      return null;
    }

    try {
      // 1. Check & Request Permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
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
        console.warn("❌ [PushNotificationService] Failed to obtain Expo push token:", errMsg);
        return null;
      }

      if (!pushToken) {
        console.warn("❌ [PushNotificationService] Could not retrieve Expo push token.");
        return null;
      }

      this.cachedToken = pushToken;

      const appVersion = Application.nativeApplicationVersion || Constants?.expoConfig?.version || "1.0.0";
      const deviceType = Platform.OS as "android" | "ios";

      // 4. Send token to backend if changed or forced
      const lastSavedToken = await AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY);
      if (lastSavedToken !== pushToken || forceReRegister) {
        try {
          const payload = {
            token: pushToken,
            deviceType,
            platform: deviceType,
            appVersion,
          };
          await driverApi.registerPushToken(payload);
          await AsyncStorage.setItem(PUSH_TOKEN_STORAGE_KEY, pushToken);
        } catch (apiErr) {
          console.warn("⚠️ [PushNotificationService] Failed to sync push token with backend:", apiErr);
        }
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
      const content = notification?.request?.content;
      const data = content?.data as StandardNotificationData;
      handleNotification(data, false, content?.title, content?.body);
    });

    // 2. User Notification Tap / Response Listener
    this.responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      const content = response?.notification?.request?.content;
      const data = content?.data as StandardNotificationData;
      handleNotification(data, true, content?.title, content?.body);
    });
  }

  /**
   * Handles notification response when app is opened from a killed state.
   */
  private handleInitialNotification(): void {
    try {
      const lastResponse = Notifications.getLastNotificationResponse();
      if (lastResponse) {
        const content = lastResponse.notification.request.content;
        const data = content?.data as StandardNotificationData;
        handleNotification(data, true, content?.title, content?.body);
      }
    } catch (e) {
      console.warn("[PushNotificationService] Failed to check initial notification:", e);
    }
  }

  /**
   * Compatibility delegation to central router
   */
  public handleNotificationNavigation(data?: StandardNotificationData): void {
    if (!data) return;
    handleNotification(data, true);
  }

  /**
   * Schedules a local notification for testing or in-app alerts.
   */
  public async scheduleLocalNotification(
    title: string,
    body: string,
    data: StandardNotificationData = { type: "order_broadcast" },
    channelId: "default" | "orders" | "emergency" = "orders",
    seconds = 1
  ): Promise<string> {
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
   */
  public async testBackgroundNotification(delaySeconds = 5): Promise<void> {
    await this.scheduleLocalNotification(
      "🛵 [TEST] Broadcast Order Alert",
      "Order #TEST-889 • ₹150.00 • Tap to accept broadcast",
      { orderId: "TEST-ORDER-123", type: "order_broadcast", screen: "available" },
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
