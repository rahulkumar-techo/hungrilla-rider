// features/auth/components/AuthHeader.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { theme } from '@/themes';

const { colors, spacing, radius, typography } = theme;

interface AuthHeaderProps {
  heading?: string;
  subheading?: string;
}

function AuthHeaderBase({ heading = 'Welcome', subheading = '' }: AuthHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.logoWrapper}>
        <Ionicons name="restaurant" size={theme.icon.lg} color={colors.primary[500]} />
      </View>

      <View style={styles.textWrapper}>
        <Text style={styles.heading}>{heading}</Text>
        {subheading ? <Text style={styles.subheading}>{subheading}</Text> : null}
      </View>
    </View>
  );
}

export const AuthHeader = React.memo(AuthHeaderBase);
AuthHeader.displayName = 'AuthHeader';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  logoWrapper: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  textWrapper: {
    alignItems: 'center',
  },
  heading: {
    fontFamily: typography.family.bold,
    fontSize: typography.size['3xl'],
    lineHeight: typography.lineHeight['3xl'],
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  subheading: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text.secondary,
  },
});
