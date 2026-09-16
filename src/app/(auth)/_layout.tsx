import { Stack } from "expo-router";
import { screenTransition } from "@/lib/screenTransitions";

export default function AuthLayout() {
  return (
    // Unified fast native transition matching the rest of the app
    <Stack screenOptions={screenTransition}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
