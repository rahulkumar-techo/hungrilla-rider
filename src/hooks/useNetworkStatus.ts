import { useEffect, useState, useCallback } from "react";
import * as Network from "expo-network";
import { onlineManager } from "@tanstack/react-query";
import { queryClient } from "@/api/query-client";

// Sync TanStack React Query online status with expo-network listener
onlineManager.setEventListener((setOnline) => {
  const subscription = Network.addNetworkStateListener((state) => {
    const isOnline = Boolean(
      state.isConnected && state.isInternetReachable !== false
    );
    setOnline(isOnline);
  });

  return () => {
    subscription.remove();
  };
});

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(true);
  const [isChecking, setIsChecking] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    // Initial check on mount
    Network.getNetworkStateAsync()
      .then((state) => {
        if (!isMounted) return;
        setIsConnected(Boolean(state.isConnected));
        setIsInternetReachable(
          state.isInternetReachable !== undefined ? state.isInternetReachable : true
        );
      })
      .catch(() => {});

    // Listen to network status changes without polling
    const subscription = Network.addNetworkStateListener((state) => {
      if (!isMounted) return;
      const connected = Boolean(state.isConnected);
      const reachable =
        state.isInternetReachable !== undefined ? state.isInternetReachable : true;

      setIsConnected(connected);
      setIsInternetReachable(reachable);

      // Auto-refetch when coming back online
      if (connected && reachable) {
        queryClient.invalidateQueries().catch(() => {});
      }
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    try {
      const state = await Network.getNetworkStateAsync();
      const connected = Boolean(state.isConnected);
      const reachable =
        state.isInternetReachable !== undefined ? state.isInternetReachable : true;

      setIsConnected(connected);
      setIsInternetReachable(reachable);

      const isOnline = connected && reachable;
      if (isOnline) {
        await queryClient.invalidateQueries();
      }
      return isOnline;
    } catch {
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  const isOffline = !isConnected || isInternetReachable === false;

  return {
    isConnected,
    isInternetReachable,
    isOffline,
    isChecking,
    checkConnection,
  };
}
