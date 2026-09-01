// features/auth/components/AuthForm.tsx
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Controller, useForm, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { theme } from '@/themes';
import { Input } from './Input';
import { PasswordField } from './PasswordField';
import { AUTH_STRINGS, AUTH_COPY } from '@/constants/auth.constants';
import type { AuthFormProps } from '@/types/auth.types';
import type { LoginFormValues } from '@/validation/login.schema';
import type { RegisterFormValues } from '@/validation/register.schema';
import { loginSchema, loginDefaultValues } from '@/validation/login.schema';
import { registerSchema, registerDefaultValues } from '@/validation/register.schema';

type MergedFormValues = LoginFormValues & RegisterFormValues;

const { colors, spacing, typography, shadow } = theme;

function AuthFormBase({
  mode,
  onForgotPassword,
  onSubmit,
  isSubmitting = false,
  submitError = null,
}: AuthFormProps) {
  const isRegister = mode === 'register';

  const schema = isRegister ? registerSchema : loginSchema;
  const defaults = isRegister ? registerDefaultValues : loginDefaultValues;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues | RegisterFormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: defaults as LoginFormValues | RegisterFormValues,
    mode: 'onBlur',
  });

  const mergedErrors = errors as Partial<
    Record<keyof MergedFormValues, { message?: string }>
  >;

  const handlePress = useCallback(() => {
    handleSubmit((values) => {
      onSubmit(values as LoginFormValues | RegisterFormValues);
    })();
  }, [handleSubmit, onSubmit]);

  return (
    <View style={styles.container}>
      {isRegister && (
        <View>
          <Controller
            control={control as unknown as Control<MergedFormValues>}
            name="name"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={AUTH_STRINGS.nameLabel}
                placeholder={AUTH_STRINGS.namePlaceholder}
                autoCapitalize="words"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={mergedErrors.name?.message}
                leftIcon="person-outline"
              />
            )}
          />
        </View>
      )}

      {isRegister && (
        <View>
          <Controller
            control={control as unknown as Control<MergedFormValues>}
            name="phone"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={AUTH_STRINGS.phoneLabel}
                placeholder={AUTH_STRINGS.phonePlaceholder}
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={mergedErrors.phone?.message}
                leftIcon="call-outline"
              />
            )}
          />
        </View>
      )}

      <Controller
        control={control as unknown as Control<MergedFormValues>}
        name="username"
        render={({ field: { value, onChange, onBlur } }) => (
          <Input
            label={AUTH_STRINGS.usernameLabel}
            placeholder={AUTH_STRINGS.usernamePlaceholder}
            autoCapitalize="none"
            autoCorrect={false}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={mergedErrors.username?.message}
            leftIcon="person-outline"
          />
        )}
      />

      <Controller
        control={control as unknown as Control<MergedFormValues>}
        name="password"
        render={({ field: { value, onChange, onBlur } }) => (
          <PasswordField
            label={AUTH_STRINGS.passwordLabel}
            placeholder={AUTH_STRINGS.passwordPlaceholder}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={mergedErrors.password?.message}
            leftIcon="lock-closed-outline"
          />
        )}
      />

      {!isRegister && (
        <Pressable
          onPress={onForgotPassword}
          hitSlop={8}
          style={styles.forgotPasswordButton}
          accessibilityRole="button"
        >
          <Text style={styles.forgotPasswordText}>{AUTH_STRINGS.forgotPassword}</Text>
        </Pressable>
      )}

      {submitError && (
        <View>
          <Text style={styles.submitError}>{submitError}</Text>
        </View>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.submitButtonPressed,
          isSubmitting && styles.submitButtonDisabled,
        ]}
        onPress={handlePress}
        disabled={isSubmitting}
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting }}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.text.inverse} />
        ) : (
          <Text style={styles.submitText}>{AUTH_COPY[mode].submitLabel}</Text>
        )}
      </Pressable>
    </View>
  );
}

export const AuthForm = React.memo(AuthFormBase);
AuthForm.displayName = 'AuthForm';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: spacing[6],
  },
  forgotPasswordText: {
    fontFamily: typography.family.medium,
    fontSize: typography.size.sm,
    color: colors.text.link,
  },
  submitError: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.sm,
    color: colors.danger[500],
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  submitButton: {
    height: theme.button.height.lg,
    borderRadius: theme.button.radius,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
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
});
