import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Animated, Text } from 'react-native';

/**
 * ProgressBar
 *
 * @param {number} progress - value between 0 and 1 (e.g. 0.65 = 65%)
 * @param {number} height - bar height in px
 * @param {string} color - fill color
 * @param {string} backgroundColor - track color
 * @param {boolean} showLabel - show percentage text
 * @param {number} duration - animation duration in ms
 */
const ProgressBar = ({
  progress = 0,
  height = 10,
  color = '#4F46E5',
  backgroundColor = '#E5E7EB',
  showLabel = false,
  duration = 400,
}: {
  progress?: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
  showLabel?: boolean;
  duration?: number;
}) => {
  const [animatedWidth] = useState(() => new Animated.Value(0));
  const clamped = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: clamped,
      duration,
      useNativeDriver: false,
    }).start();
  }, [clamped, duration, animatedWidth]);

  const widthInterpolated = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={[styles.track, { height, backgroundColor, borderRadius: height / 2 }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: widthInterpolated,
              height,
              backgroundColor: color,
              borderRadius: height / 2,
            },
          ]}
        />
      </View>
      {showLabel && (
        <Text style={styles.label}>{Math.round(clamped * 100)}%</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  label: {
    marginTop: 4,
    fontSize: 12,
    color: '#374151',
    textAlign: 'right',
  },
});

export default ProgressBar;