import type { ComponentProps } from "react";
import type { Stack } from "expo-router";

import { theme } from "@/themes";

// Screen options type derived from expo-router's Stack, so we don't depend on
// a deep import of @react-navigation/native-stack.
type StackScreenOptions = NonNullable<
  ComponentProps<typeof Stack>["screenOptions"]
>;

/**
 * ── Shared screen transition ─────────────────────────────────
 *
 * A single, premium-feeling transition used by every Stack in the app so that
 * navigating between screens always feels consistent. We use the native
 * horizontal slide (fast, gesture-driven, GPU-accelerated) with a tuned,
 * slightly slower-than-default timing for a smooth, high-end settle.
 *
 * Spread `screenTransition` into a Stack's `screenOptions`.
 */

// Simple native push/pop timing. Kept modest so it feels smooth without adding
// custom overlay/shared-element complexity.
const OPEN_DURATION = 150;

export const screenTransition: StackScreenOptions = {
  headerShown: false,

  // Native horizontal slide. Gives the classic premium "push" feel and enables
  // the interactive back-swipe gesture.
  animation: "slide_from_right",

  // Custom, symmetric timing so every push/pop feels identical app-wide.
  animationDuration: OPEN_DURATION,

  // Interactive swipe-to-go-back for a native, fluid feel.
  gestureEnabled: true,

  // Keep the destination background solid during the transition so there is
  // never a flash of white between screens.
  contentStyle: {
    backgroundColor: theme.colors.background.primary,
  },
};

/**
 * A subtler fade transition for flows where a horizontal slide feels wrong
 * (e.g. auth <-> app root swaps). Spread this instead of `screenTransition`.
 */
export const fadeTransition: StackScreenOptions = {
  ...screenTransition,
  animation: "fade",
};

/**
 * Hardware-accelerated, GPU-optimized slide from bottom transition.
 * Uses native Android Fragment/Window animations and iOS modal presentation.
 */
export const slideFromBottomTransition: StackScreenOptions = {
  headerShown: false,
  animation: "slide_from_bottom",
  animationDuration: 200,
  gestureEnabled: true,
  gestureDirection: "vertical",
  contentStyle: {
    backgroundColor: theme.colors.background.primary,
  },
};

