// features/auth/screens/ForgotPasswordScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { z } from 'zod';
import Animated, { FadeIn } from 'react-native-reanimated';
import { theme } from '@/themes';
import { Input } from '@/components/auth/Input';
import { AUTH_STRINGS } from '@/constants/auth.constants';

const { colors, spacing, radius, typography, shadow, icon } = theme;

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const { control, handleSubmit, formState } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
    mode: 'onBlur',
  });

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const onSubmit = handleSubmit(async () => {
    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setIsSent(true);
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={handleBack}
            hitSlop={12}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={icon.md} color={colors.text.primary} />
          </Pressable>

          <View style={styles.iconWrapper}>
            <Ionicons name="lock-open-outline" size={icon.xl} color={colors.primary[500]} />
          </View>

          <Text style={styles.heading}>{AUTH_STRINGS.forgotPasswordHeading}</Text>
          <Text style={styles.subheading}>{AUTH_STRINGS.forgotPasswordSubheading}</Text>

          {isSent ? (
            <Animated.View entering={FadeIn} style={styles.successBanner}>
              <Ionicons name="checkmark-circle" size={icon.md} color={colors.success[500]} />
              <Text style={styles.successText}>{AUTH_STRINGS.forgotPasswordSuccess}</Text>
            </Animated.View>
          ) : (
            <>
              <Controller
                control={control}
                name="email"
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input
                    label={AUTH_STRINGS.emailLabel}
                    placeholder={AUTH_STRINGS.emailPlaceholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={formState.errors.email?.message}
                    leftIcon="mail-outline"
                  />
                )}
              />

              <Pressable
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && styles.submitButtonPressed,
                  isSubmitting && styles.submitButtonDisabled,
                ]}
                onPress={onSubmit}
                disabled={isSubmitting}
                accessibilityRole="button"
                accessibilityState={{ disabled: isSubmitting }}
              >
                <Text style={styles.submitText}>{AUTH_STRINGS.forgotPasswordSubmit}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surface.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[6],
    ...shadow.xs,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  heading: {
    fontFamily: typography.family.bold,
    fontSize: typography.size['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  subheading: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text.secondary,
    marginBottom: spacing[8],
  },
  submitButton: {
    height: theme.button.height.lg,
    borderRadius: theme.button.radius,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing[3],
    ...shadow.sm,
  },
  submitButtonPressed: {
    backgroundColor: colors.primary[600],
  },
  submitButtonDisabled: {
    opacity: theme.opacity.disabled,
  },
  submitText: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.base,
    color: colors.text.inverse,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    backgroundColor: colors.success[50],
    borderRadius: radius.md,
    padding: spacing[4],
  },
  successText: {
    flex: 1,
    fontFamily: typography.family.regular,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.text.primary,
  },
});