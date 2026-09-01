import { ReactNode } from "react";
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { theme } from "@/themes";

/* ─── Types ─── */
export interface CardProps extends Omit<PressableProps, "style"> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
  flat?: boolean;
  borderless?: boolean;
  backgroundColor?: string;
  radius?: number;
}

/* ─── Component ─── */
export default function Card({
  children,
  style,
  onPress,
  noPadding = false,
  flat = false,
  borderless = false,
  backgroundColor = theme.colors.surface.primary,
  radius = theme.card.radius,
  disabled,
  ...props
}: CardProps) {
  const outerStyle: ViewStyle[] = [
    {
      width: "100%",           // <-- default width so Card never relies solely on caller
      borderRadius: radius,
      overflow: "hidden",
    },
    // flat && theme.shadow.sm,
  ];

  const innerStyle: ViewStyle = {
    overflow: "hidden",
    backgroundColor,
    borderRadius: radius,
    padding: noPadding ? 0 : theme.card.padding,
    borderWidth: borderless ? 0 : StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
  };

  if (onPress) {
    return (
      <Pressable
        disabled={disabled}
        onPress={onPress}
        // android_ripple={null}
        style={({ pressed }) => [
          outerStyle,
          style,
          {
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
          pressed && {
            opacity: theme.opacity.pressed,
          },
          disabled && { opacity: theme.opacity.disabled },
        ]}
        {...props}
      >
        <View style={innerStyle}>{children}</View>
      </Pressable>
    );
  }

  return (
    <View style={[outerStyle, style]}>
      <View style={innerStyle}>{children}</View>
    </View>
  );
}