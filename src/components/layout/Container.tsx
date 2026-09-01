import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

const BRAND_MOTION = {
  duration: {
    enter: 380,
    exit: 380,
    layout: 320,
  },
  distance: 16,
  easing: {
    standard: Easing.bezier(0.22, 1, 0.36, 1),
    exit: Easing.bezier(0.22, 1, 0.36, 1),
  },
};

const signatureEntering = FadeIn.duration(BRAND_MOTION.duration.enter)
  .easing(BRAND_MOTION.easing.standard)
  .withInitialValues({
    opacity: 0,
    transform: [{ translateY: BRAND_MOTION.distance }],
  } as any);

const signatureExiting = FadeOut.duration(BRAND_MOTION.duration.exit).easing(
  BRAND_MOTION.easing.exit
);

const signatureLayout = LinearTransition.duration(
  BRAND_MOTION.duration.layout
).easing(BRAND_MOTION.easing.standard);

type ContainerProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export default function Container({ children, style }: ContainerProps) {
  return (
    <View style={style}>
      {children}
    </View>
  );
}

export { BRAND_MOTION, signatureEntering, signatureExiting, signatureLayout };
