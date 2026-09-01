// The base component.
// It can be either a row or column.

import { ReactNode } from "react";
import {
  FlexAlignType,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";

type StackProps = {
  children: ReactNode;
  direction?: "row" | "column";
  gap?: number;
  flex?: number;
  wrap?: ViewStyle["flexWrap"];
  align?: FlexAlignType;
  justify?: ViewStyle["justifyContent"];
  style?: StyleProp<ViewStyle>;
};

export default function Stack({
  children,
  direction = "column",
  gap = 0,
  flex,
  wrap = "nowrap",
  align,
  justify,
  style,
}: StackProps) {
  return (
    <View
      style={[
        {
          flex,
          flexDirection: direction,
          gap,
          flexWrap: wrap,
          alignItems: align,
          justifyContent: justify,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}