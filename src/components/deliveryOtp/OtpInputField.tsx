import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface OtpInputFieldProps {
  otp: string;
  isOtpVerified: boolean;
  resendCooldown: number;
  isRequestPending: boolean;
  disabled: boolean;
  onChangeOtp: (text: string) => void;
  onRequestOtp: () => void;
  onSubmit: () => void;
}

export default function OtpInputField({
  otp,
  isOtpVerified,
  resendCooldown,
  isRequestPending,
  disabled,
  onChangeOtp,
  onRequestOtp,
  onSubmit,
}: OtpInputFieldProps) {
  return (
    <View style={styles.inputSection}>
      <View style={styles.inputHeaderRow}>
        <Text style={styles.inputLabel}>Customer Verification OTP</Text>
        <TouchableOpacity
          onPress={onRequestOtp}
          disabled={resendCooldown > 0 || isRequestPending}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.requestOtpLink,
              (resendCooldown > 0 || isRequestPending) &&
                styles.requestOtpLinkDisabled,
            ]}
          >
            {isRequestPending
              ? "Sending..."
              : resendCooldown > 0
              ? `Resend in ${resendCooldown}s`
              : "Send / Resend OTP"}
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.inputContainer,
          isOtpVerified && styles.inputContainerVerified,
        ]}
      >
        <Ionicons
          name={isOtpVerified ? "shield-checkmark" : "key-outline"}
          size={20}
          color={isOtpVerified ? "#059669" : theme.colors.text.tertiary}
          style={styles.inputIcon}
        />
        <TextInput
          style={styles.textInput}
          placeholder="e.g. 4829"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          returnKeyType="done"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          maxLength={6}
          value={otp}
          onChangeText={onChangeOtp}
          onSubmitEditing={onSubmit}
          editable={!disabled}
        />
        {otp.length > 0 && !disabled && (
          <TouchableOpacity
            onPress={() => onChangeOtp("")}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inputSection: {
    gap: 6,
  },
  inputHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
  },
  requestOtpLink: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
  requestOtpLinkDisabled: {
    color: theme.colors.text.disabled,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  inputContainerVerified: {
    borderColor: "#10B981",
    backgroundColor: "#F0FDF4",
  },
  inputIcon: {
    marginRight: 2,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    letterSpacing: 4,
  },
});
