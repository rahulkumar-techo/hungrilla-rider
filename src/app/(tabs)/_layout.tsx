import React from "react";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Redirect, Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUserStore } from "@/store/user.store";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { OfflineStateView } from "@/components/common/OfflineStateView";
import { theme } from "@/themes";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type TabConfig = {
  name: string;
  title: string;
  activeIcon: IconName;
  inactiveIcon: IconName;
};

const TABS: TabConfig[] = [
  {
    name: "home",
    title: "Home",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  {
    name: "available",
    title: "Available",
    activeIcon: "list",
    inactiveIcon: "list-outline",
  },
  {
    name: "active",
    title: "Active",
    activeIcon: "cube",
    inactiveIcon: "cube-outline",
  },
  {
    name: "done",
    title: "Done",
    activeIcon: "checkmark-circle",
    inactiveIcon: "checkmark-circle-outline",
  },
  {
    name: "profile",
    title: "Profile",
    activeIcon: "person",
    inactiveIcon: "person-outline",
  },
];

export default function TabLayout() {
  const user = useUserStore((state) => state.user);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const insets = useSafeAreaInsets();
  const { isOffline, isChecking, checkConnection } = useNetworkStatus();

  if (!isHydrated) {
    return null;
  }
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }
  // Only redirect if user profile explicitly has non-delivery role
  if (user && user.role !== "delivery") {
    return <Redirect href="/(auth)/login" />;
  }

  const tabBarHeight = 60 + insets.bottom;

  return (
    <View style={styles.container}>
      <Tabs
        backBehavior="none"
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: theme.colors.primary[500],
          tabBarInactiveTintColor: theme.colors.text.secondary,
          tabBarStyle: {
            height: tabBarHeight,
            paddingBottom: Math.max(insets.bottom, 6),
            paddingTop: 6,
            backgroundColor: theme.colors.surface.primary,
            borderTopWidth: 1,
            borderTopColor: theme.colors.border.light,
            elevation: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontFamily: theme.typography.family.medium,
          },
        }}
      >
        {TABS.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons
                  name={focused ? tab.activeIcon : tab.inactiveIcon}
                  size={22}
                  color={color}
                />
              ),
            }}
          />
        ))}
      </Tabs>

      {/* Show offline screen when no internet connection, keeping tabs interactable */}
      {isOffline && (
        <View
          style={[styles.offlineOverlay, { bottom: tabBarHeight }]}
          pointerEvents="box-none"
        >
          <OfflineStateView
            onRefresh={checkConnection}
            isChecking={isChecking}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  offlineOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
});

