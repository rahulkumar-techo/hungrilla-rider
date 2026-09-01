// features/auth/components/PasswordField.tsx
import React, { forwardRef, useCallback, useState } from 'react';
import { Pressable, TextInput } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { theme } from '@/themes';
import { Input, type InputProps } from './Input';

export type PasswordFieldProps = Omit<InputProps, 'secureTextEntry' | 'rightElement'>;

/**
 * Password input with a secure-entry toggle.
 * Wraps `Input` rather than duplicating its layout/error logic.
 */
export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(
  (props, ref) => {
    const [isVisible, setIsVisible] = useState(false);

    const toggleVisibility = useCallback(() => {
      setIsVisible((prev) => !prev);
    }, []);

    return (
      <Input
        ref={ref}
        {...props}
        secureTextEntry={!isVisible}
        rightElement={
          <Pressable
            onPress={toggleVisibility}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={isVisible ? 'eye-off-outline' : 'eye-outline'}
              size={theme.icon.sm}
              color={theme.colors.text.tertiary}
            />
          </Pressable>
        }
      />
    );
  }
);
PasswordField.displayName = 'PasswordField';