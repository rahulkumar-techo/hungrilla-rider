// features/auth/components/AuthFooter.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { theme } from '@/themes';

const { colors, spacing, typography } = theme;

interface AuthFooterProps {
  prompt: string;
  label: string;
  href: string;
}

function AuthFooterBase({ prompt, label, href }: AuthFooterProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{prompt} </Text>
      <Pressable
        onPress={() => router.replace(href as any)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={styles.toggleLabel}>{label}</Text>
      </Pressable>
    </View>
  );
}

export const AuthFooter = React.memo(AuthFooterBase);
AuthFooter.displayName = 'AuthFooter';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing[8],
    paddingBottom: spacing[4],
  },
  prompt: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.sm,
    color: colors.text.secondary,
  },
  toggleLabel: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.sm,
    color: colors.text.link,
  },
});
