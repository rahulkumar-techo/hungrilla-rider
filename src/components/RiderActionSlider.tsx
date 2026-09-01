import React, { useCallback } from "react";
import {
  LayoutChangeEvent,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { theme } from "@/themes";

interface Props {
  /** Text to display on the slider track */
  title: string;
  /** Callback triggered when user successfully completes sliding at least 90% */
  onComplete: () => void;
  /** Optional icon name for the sliding knob */
  knobIcon?: React.ComponentProps<typeof Ionicons>["name"];
  /** Background track color (default emerald green) */
  backgroundColor?: string;
  /** Disabled state */
  disabled?: boolean;
}

const KNOB_SIZE = 50;
const PADDING = 5;
const SLIDER_HEIGHT = 60;
// Completion threshold required: 90% of total slide distance
const COMPLETION_THRESHOLD = 0.9;

export default function RiderActionSlider({
  title,
  onComplete,
  knobIcon = "chevron-forward",
  backgroundColor = "#10B981",
  disabled = false,
}: Props) {
  const translateX = useSharedValue(0);
  const maxSlide = useSharedValue(0);
  const startX = useSharedValue(0);

  const handleCompleteJS = useCallback(() => {
    try {
      Vibration.vibrate(60);
    } catch {}
    onComplete();
  }, [onComplete]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    const distance = Math.max(0, width - KNOB_SIZE - PADDING * 2);
    maxSlide.value = distance;
  };

  const panGesture = Gesture.Pan()
    .enabled(!disabled)
    .activeOffsetX([-5, 5])
    .failOffsetY([-15, 15])
    .onStart(() => {
      "worklet";
      startX.value = translateX.value;
    })
    .onUpdate((e) => {
      "worklet";
      const max = maxSlide.value;
      if (max <= 0) return;
      const nextX = startX.value + e.translationX;
      translateX.value = Math.max(0, Math.min(nextX, max));
    })
    .onEnd(() => {
      "worklet";
      const max = maxSlide.value;

      // Requires at least 90% slide to complete action
      if (max > 0 && translateX.value >= max * COMPLETION_THRESHOLD) {
        translateX.value = withTiming(max, { duration: 80 }, (finished) => {
          if (finished) {
            runOnJS(handleCompleteJS)();
            // Reset directly back without bounce
            translateX.value = withTiming(0, { duration: 150 });
          }
        });
      } else {
        // Return back to start with smooth timing animation (no bouncing effect)
        translateX.value = withTiming(0, { duration: 180 });
      }
    });

  const animatedKnobStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const animatedChevronStyle = useAnimatedStyle(() => {
    const max = maxSlide.value || 1;
    const progress = translateX.value / max;
    const rotate = `${interpolate(
      progress,
      [0, 1],
      [0, 15],
      Extrapolation.CLAMP
    )}deg`;

    return {
      transform: [{ rotate }],
    };
  });

  const animatedTextStyle = useAnimatedStyle(() => {
    const max = maxSlide.value || 1;
    const opacity = interpolate(
      translateX.value,
      [0, max * 0.6],
      [1, 0.05],
      Extrapolation.CLAMP
    );

    return {
      opacity,
    };
  });

  const animatedFillStyle = useAnimatedStyle(() => {
    return {
      width: translateX.value + KNOB_SIZE + PADDING * 2,
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <View
        onLayout={handleLayout}
        style={[
          styles.sliderTrack,
          { backgroundColor },
          disabled && styles.disabledTrack,
        ]}
      >
        {/* Active progress fill layer */}
        <Animated.View style={[styles.progressFill, animatedFillStyle]} />

        {/* Center Action Title */}
        <Animated.View style={[styles.textContainer, animatedTextStyle]}>
          <Text style={styles.actionText}>{title}</Text>
        </Animated.View>

        {/* Swipeable Thumb / Knob with chevron-forward icon */}
        <Animated.View style={[styles.knob, animatedKnobStyle]}>
          <Animated.View style={animatedChevronStyle}>
            <Ionicons name={knobIcon} size={26} color={backgroundColor} />
          </Animated.View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sliderTrack: {
    width: "100%",
    height: SLIDER_HEIGHT,
    borderRadius: SLIDER_HEIGHT / 2,
    justifyContent: "center",
    padding: PADDING,
    position: "relative",
    overflow: "hidden",
  },
  disabledTrack: {
    opacity: 0.6,
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    borderRadius: SLIDER_HEIGHT / 2,
  },
  textContainer: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 60,
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    textAlign: "center",
  },
  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
});
