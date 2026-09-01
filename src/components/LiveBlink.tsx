import React, { useEffect } from 'react'
import { StyleSheet, Text, View, StyleProp, ViewStyle, TextStyle } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated'
import { theme } from '@/themes'

export type LiveBlinkProps = {
  live: boolean
  label?: string
  offlineLabel?: string
  size?: number
  color?: string
  offlineColor?: string
  showLabel?: boolean
  containerStyle?: StyleProp<ViewStyle>
  textStyle?: StyleProp<TextStyle>
}

const LiveBlink = ({
  live,
  label = 'LIVE',
  offlineLabel,
  size = 8,
  color = '#10B981',
  offlineColor = '#6B7280',
  showLabel = true,
  containerStyle,
  textStyle,
}: LiveBlinkProps) => {
  const opacity = useSharedValue(1)

  useEffect(() => {
    if (live) {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.25, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
        ),
        -1, // infinite loop
        false
      )
    } else {
      cancelAnimation(opacity)
      opacity.value = withTiming(1, { duration: 200 })
    }

    return () => {
      cancelAnimation(opacity);
    };
  }, [live, opacity]);


  const dotStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const dotColor = live ? color : offlineColor
  const textColor = live ? color : offlineColor
  // Correctly fallback to offlineLabel, label, or default 'OFFLINE'
  const displayLabel = live ? (label ?? 'LIVE') : (offlineLabel ?? label ?? 'OFFLINE')

  return (
    <View style={[styles.container, containerStyle]}>
      <Animated.View
        style={[
          styles.dot,
          dotStyle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: dotColor,
          },
        ]}
      />
      {showLabel && (
        <Text style={[styles.label, { color: textColor }, textStyle]}>
          {displayLabel}
        </Text>
      )}
    </View>
  )
}

export default LiveBlink

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    marginRight: 2,
  },
  label: {
    fontSize: 12,
    fontFamily: theme?.typography?.family?.medium || undefined,
    fontWeight: '600',
  },
})