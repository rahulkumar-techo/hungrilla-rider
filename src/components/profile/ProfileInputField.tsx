import React from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface ProfileInputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  iconName: React.ComponentProps<typeof Ionicons>["name"];
  keyboardType?: "default" | "url" | "phone-pad";
  hint?: string;
  disabled?: boolean;
  onClear?: () => void;
}

export default function ProfileInputField({
  label,
  value,
  onChangeText,
  placeholder,
  iconName,
  keyboardType = "default",
  hint,
  disabled = false,
  onClear,
}: ProfileInputFieldProps) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Ionicons name={iconName} size={18} color={theme.colors.text.tertiary} />
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType={keyboardType}
          editable={!disabled}
        />
        {value.length > 0 && onClear && !disabled && (
          <TouchableOpacity onPress={onClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close-circle" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>
      {hint && <Text style={styles.fieldHint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },
  fieldHint: {
    fontSize: 10,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
});
