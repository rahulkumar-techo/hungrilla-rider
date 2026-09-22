import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, ViewStyle, TextStyle, Animated } from 'react-native';
import LottieView from 'lottie-react-native';

import { colors, typography, spacing } from '@/themes';

// Minimum display time in ms to avoid flash when auth hydration finishes instantly
const MIN_SPLASH_DURATION_MS = 1000;
// Smooth fade-out transition duration in ms
const FADE_OUT_DURATION_MS = 250;

interface SplashScreenProps {
  /** True once fonts/theme/auth/data are ready. */
  isAppReady: boolean;
  /** Fires the instant this layer has mounted, so RootLayout can safely hide the native splash. */
  onReadyToDisplay?: () => void;
  /** Fires once data is ready and fade-out animation completes. */
  onAnimationComplete?: () => void;
}

export default function HungrillaSplash({
  isAppReady,
  onReadyToDisplay,
  onAnimationComplete,
}: SplashScreenProps): React.JSX.Element {
  const [fadeOpacity] = useState(() => new Animated.Value(1));
  const mountTimeRef = useRef(0);
  const hasTriggeredFadeRef = useRef(false);

  useEffect(() => {
    mountTimeRef.current = Date.now();
  }, []);

  // Notify RootLayout to hide native splash screen once custom splash renders
  useEffect(() => {
    // Small delay ensures Lottie layer paints before native splash dismisses
    const timer = setTimeout(() => {
      onReadyToDisplay?.();
    }, 50);
    return () => clearTimeout(timer);
  }, [onReadyToDisplay]);

  // Handle smooth transition once app state is ready
  useEffect(() => {
    if (!isAppReady || hasTriggeredFadeRef.current) return;

    // Calculate remaining duration to prevent abrupt disappearance
    const startTime = mountTimeRef.current || Date.now();
    const elapsedTime = Date.now() - startTime;
    const remainingTime = Math.max(0, MIN_SPLASH_DURATION_MS - elapsedTime);

    const timer = setTimeout(() => {
      hasTriggeredFadeRef.current = true;
      // Fade out custom splash smoothly over the already-rendered destination screen
      Animated.timing(fadeOpacity, {
        toValue: 0,
        duration: FADE_OUT_DURATION_MS,
        useNativeDriver: true,
      }).start(() => {
        onAnimationComplete?.();
      });
    }, remainingTime);

    return () => clearTimeout(timer);
  }, [isAppReady, onAnimationComplete, fadeOpacity]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.container, { opacity: fadeOpacity }]}
    >
      <View style={styles.content}>
        <LottieView
          source={require('@/assets/animations/loading.json')}
          autoPlay
          loop
          speed={1.5}
          style={styles.lottie}
        />
        <Text style={styles.titleText}>
          Hungri<Text style={styles.accentText}>lla</Text>{" "}
          <Text style={styles.riderText}>Rider</Text>
        </Text>
      </View>
    </Animated.View>
  );
}

interface Styles {
  container: ViewStyle;
  content: ViewStyle;
  lottie: ViewStyle;
  titleText: TextStyle;
  accentText: TextStyle;
  riderText: TextStyle;
}

const styles = StyleSheet.create<Styles>({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    width: 200,
    height: 200,
  },
  titleText: {
    marginTop: spacing[4],
    fontSize: typography.size['4xl'],
    fontFamily: typography.family.bold,
    fontWeight: typography.weight.bold as TextStyle['fontWeight'],
    color: colors.text.primary,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  accentText: {
    color: colors.primary[500],
  },
  riderText: {
    color: colors.primary[600],
    fontFamily: typography.family.semiBold,
  },
});