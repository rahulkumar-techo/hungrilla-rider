import React, { ReactNode } from "react";
import { Platform, StyleProp, ViewStyle } from "react-native";
import {
  KeyboardAwareScrollView,
} from "react-native-keyboard-controller";

type KeyboardResponsiveContainerProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  bottomOffset?: number;
};

export default function KeyboardResponsiveContainer({
  children,
  style,
  contentContainerStyle,
  bottomOffset = 24,
}: KeyboardResponsiveContainerProps) {
  return (
    <KeyboardAwareScrollView
      style={style}
      contentContainerStyle={contentContainerStyle}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={
        Platform.OS === "ios" ? "interactive" : "on-drag"
      }
      bottomOffset={bottomOffset}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}