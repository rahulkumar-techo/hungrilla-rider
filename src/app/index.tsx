import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#208AEF";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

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

  // GATE 3: Rider Home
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

