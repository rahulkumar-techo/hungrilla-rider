import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus, Linking } from "react-native";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { pushNotificationService } from "@/services/push-notification";

export interface PermissionState {
  locationGranted: boolean;
  notificationGranted: boolean;
  locationCanAskAgain: boolean;
  notificationCanAskAgain: boolean;
  isChecking: boolean;
  isRequestingLocation: boolean;
  isRequestingNotification: boolean;
  allGranted: boolean;
  checkPermissions: () => Promise<{ locationGranted: boolean; notificationGranted: boolean }>;
  requestLocationPermission: () => Promise<boolean>;
  requestNotificationPermission: () => Promise<boolean>;
  openAppSettings: () => Promise<void>;
}

export function useAppPermissions(): PermissionState {
  const [locationGranted, setLocationGranted] = useState(true);
  const [notificationGranted, setNotificationGranted] = useState(true);
  const [locationCanAskAgain, setLocationCanAskAgain] = useState(true);
  const [notificationCanAskAgain, setNotificationCanAskAgain] = useState(true);
  const [isChecking, setIsChecking] = useState(true);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [isRequestingNotification, setIsRequestingNotification] = useState(false);

  const isMountedRef = useRef(true);

  // Single authoritative check for both permissions without conflict
  const checkPermissions = useCallback(async () => {
    try {
      const [locPerm, notifPerm] = await Promise.all([
        Location.getForegroundPermissionsAsync().catch(() => null),
        Notifications.getPermissionsAsync().catch(() => null),
      ]);

      if (!isMountedRef.current) return { locationGranted: true, notificationGranted: true };

      const isLocOk = locPerm?.status === "granted";
      const isNotifOk = notifPerm?.status === "granted";

      setLocationGranted(isLocOk);
      setLocationCanAskAgain(locPerm?.canAskAgain ?? true);

      setNotificationGranted(isNotifOk);
      setNotificationCanAskAgain(notifPerm?.canAskAgain ?? true);

      return { locationGranted: isLocOk, notificationGranted: isNotifOk };
    } catch {
      return { locationGranted: false, notificationGranted: false };
    } finally {
      if (isMountedRef.current) {
        setIsChecking(false);
      }
    }
  }, []);

  // Request Location permission
  const requestLocationPermission = useCallback(async (): Promise<boolean> => {
    if (isRequestingLocation) return false;
    setIsRequestingLocation(true);

    try {
      const current = await Location.getForegroundPermissionsAsync().catch(() => null);

      if (current?.status === "granted") {
        if (isMountedRef.current) setLocationGranted(true);
        return true;
      }

      // If user selected "Don't ask again", redirect to settings
      if (current && !current.canAskAgain && current.status === "denied") {
        await Linking.openSettings();
        return false;
      }

      const res = await Location.requestForegroundPermissionsAsync();
      const granted = res.status === "granted";

      if (isMountedRef.current) {
        setLocationGranted(granted);
        setLocationCanAskAgain(res.canAskAgain);
      }

      return granted;
    } catch {
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsRequestingLocation(false);
      }
    }
  }, [isRequestingLocation]);

  // Request Notification permission
  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (isRequestingNotification) return false;
    setIsRequestingNotification(true);

    try {
      const current = await Notifications.getPermissionsAsync().catch(() => null);

      if (current?.status === "granted") {
        if (isMountedRef.current) setNotificationGranted(true);
        return true;
      }

      // If user previously selected "Don't ask again", redirect to settings
      if (current && !current.canAskAgain && current.status === "denied") {
        await Linking.openSettings();
        return false;
      }

      const res = await Notifications.requestPermissionsAsync();
      const granted = res.status === "granted";

      if (isMountedRef.current) {
        setNotificationGranted(granted);
        setNotificationCanAskAgain(res.canAskAgain);
      }

      if (granted) {
        // Register token with backend in background
        pushNotificationService.registerForPushNotifications(true).catch(() => {});
      }

      return granted;
    } catch {
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsRequestingNotification(false);
      }
    }
  }, [isRequestingNotification]);

  const openAppSettings = useCallback(async () => {
    try {
      await Linking.openSettings();
    } catch {}
  }, []);

  // Check on mount & subscribe to app foregrounding
  useEffect(() => {
    isMountedRef.current = true;
    let isActive = true;

    const performInitialCheck = async () => {
      try {
        const [locPerm, notifPerm] = await Promise.all([
          Location.getForegroundPermissionsAsync().catch(() => null),
          Notifications.getPermissionsAsync().catch(() => null),
        ]);

        if (!isActive) return;

        setLocationGranted(locPerm?.status === "granted");
        setLocationCanAskAgain(locPerm?.canAskAgain ?? true);
        setNotificationGranted(notifPerm?.status === "granted");
        setNotificationCanAskAgain(notifPerm?.canAskAgain ?? true);
      } catch {
        // Keep defaults
      } finally {
        if (isActive) {
          setIsChecking(false);
        }
      }
    };

    void performInitialCheck();

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === "active") {
        void checkPermissions();
      }
    };

    const sub = AppState.addEventListener("change", handleAppStateChange);

    return () => {
      isActive = false;
      isMountedRef.current = false;
      sub.remove();
    };
  }, [checkPermissions]);

  const allGranted = locationGranted && notificationGranted;

  return {
    locationGranted,
    notificationGranted,
    locationCanAskAgain,
    notificationCanAskAgain,
    isChecking,
    isRequestingLocation,
    isRequestingNotification,
    allGranted,
    checkPermissions,
    requestLocationPermission,
    requestNotificationPermission,
    openAppSettings,
  };
}
