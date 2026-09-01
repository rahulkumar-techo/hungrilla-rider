import React, { useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@/themes';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SocialAuth } from '@/components/auth/SocialAuth';
import type { SocialProviderId } from "@/types/auth.types";

const { colors, spacing } = theme;

interface AuthScreenProps {
  children: React.ReactNode;
  onForgotPassword?: () => void;
}

export default function AuthScreen({
  children,
  onForgotPassword,
}: AuthScreenProps) {
  const handleSocialProviderPress = useCallback((provider: SocialProviderId) => {
    console.log(`[auth] social login pressed: ${provider}`);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader />

          {children}

          <SocialAuth onProviderPress={handleSocialProviderPress} />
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
    paddingTop: spacing[10],
    paddingBottom: spacing[6],
  },
});
