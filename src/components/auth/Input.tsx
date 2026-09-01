// features/auth/components/Input.tsx
import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { theme } from '@/themes';
import { Ionicons } from '@react-native-vector-icons/ionicons';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const { colors, spacing, typography, input } = theme;

export interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  leftIcon?: IoniconName;
  rightElement?: React.ReactNode;
}

/**
 * Reusable, theme-driven text field.
 * Stateless aside from local focus tracking (purely visual).
 */
export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, leftIcon, rightElement, style, onFocus, onBlur, ...rest }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
      <View style={styles.container}>
        <Text style={styles.label}>{label}</Text>

        <View
          style={[
            styles.inputWrapper,
            isFocused && styles.inputWrapperFocused,
            !!error && styles.inputWrapperError,
          ]}
        >
          {leftIcon && (
            <Ionicons
              name={leftIcon}
              size={theme.icon.sm}
              color={isFocused ? colors.primary[500] : colors.text.tertiary}
              style={styles.leftIcon}
            />
          )}

          <TextInput
            ref={ref}
            style={[styles.input, style]}
            placeholderTextColor={colors.text.disabled}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            {...rest}
          />

          {rightElement}
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <View style={styles.errorPlaceholder} />
        )}
      </View>
    );
  }
);
Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[2],
  },
  label: {
    fontFamily: typography.family.medium,
    fontSize: typography.size.sm,
    color: colors.text.secondary,
    marginBottom: spacing[2],
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: input.height,
    borderRadius: input.radius,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    backgroundColor: colors.surface.primary,
    paddingHorizontal: spacing[4],
  },
  inputWrapperFocused: {
    borderColor: colors.border.focus,
  },
  inputWrapperError: {
    borderColor: colors.danger[500],
  },
  leftIcon: {
    marginRight: spacing[2],
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: typography.family.regular,
    fontSize: typography.size.base,
    color: colors.text.primary,
  },
  errorText: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.xs,
    color: colors.danger[500],
    marginTop: spacing[1],
  },
  errorPlaceholder: {
    height: typography.lineHeight.xs,
    marginTop: spacing[1],
  },
});