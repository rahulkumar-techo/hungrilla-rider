// features/auth/components/SocialAuth.tsx
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { theme } from '@/themes';
import { AUTH_STRINGS, SOCIAL_PROVIDERS } from '@/constants/auth.constants';
import type { SocialAuthProps, SocialProvider } from '@/types/auth.types';

const { colors, spacing, radius, typography, shadow } = theme;

interface SocialButtonProps {
  provider: SocialProvider;
  onPress: (id: SocialProvider['id']) => void;
}

const SocialButton = React.memo(({ provider, onPress }: SocialButtonProps) => {
  const handlePress = useCallback(() => onPress(provider.id), [onPress, provider.id]);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.socialButton,
        pressed && styles.socialButtonPressed,
      ]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Continue with ${provider.label}`}
    >
      <Ionicons name={provider.icon} size={theme.icon.md} color={colors.text.primary} />
    </Pressable>
  );
});
SocialButton.displayName = 'SocialButton';

function SocialAuthBase({ onProviderPress }: SocialAuthProps) {
  return (
    <View style={styles.container}>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>{AUTH_STRINGS.orContinueWith}</Text>
        <View style={styles.dividerLine} />
      </View>

      <View style={styles.buttonsRow}>
        {SOCIAL_PROVIDERS.map((provider) => (
          <SocialButton key={provider.id} provider={provider} onPress={onProviderPress ?? (() => {})} />
        ))}
      </View>
    </View>
  );
}

export const SocialAuth = React.memo(SocialAuthBase);
SocialAuth.displayName = 'SocialAuth';

const styles = StyleSheet.create({
  container: {
    marginTop: spacing[7],
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.light,
  },
  dividerText: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.sm,
    color: colors.text.tertiary,
    marginHorizontal: spacing[3],
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing[4],
  },
  socialButton: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    backgroundColor: colors.surface.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.xs,
  },
  socialButtonPressed: {
    backgroundColor: colors.surface.pressed,
  },
});