import { Stack } from "expo-router";

// import { screenTransition } from "@/lib/screenTransitions";

export default function AuthLayout() {
  return (
    // Same shared transition as the rest of the app for a consistent feel.
    <Stack
      screenOptions={{
       headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
