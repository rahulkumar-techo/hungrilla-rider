import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ViewStyle, TextStyle } from 'react-native';
import LottieView from 'lottie-react-native';

import { colors, typography, spacing } from '@/themes';

interface SplashScreenProps {
  /** True once fonts/theme/auth/data are ready. */
  isAppReady: boolean;
  /** Fires the instant this layer has mounted, so RootLayout can safely hide the native splash. */
  onReadyToDisplay?: () => void;
  /** Fires once data is ready — safe point to unmount this component. */
  onAnimationComplete?: () => void;
}

export default function HungrillaSplash({
  isAppReady,
  onReadyToDisplay,
  onAnimationComplete,
}: SplashScreenProps): React.JSX.Element {
  useEffect(() => {
    onReadyToDisplay?.();
  }, [onReadyToDisplay]);

  useEffect(() => {
    if (isAppReady) {
      onAnimationComplete?.();
    }
  }, [isAppReady, onAnimationComplete]);

  return (
    <View style={styles.container}>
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
    </View>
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