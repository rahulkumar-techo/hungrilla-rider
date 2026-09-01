import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface GoalProgressCardProps {
  current: number;
  target: number;
  bonusAmount?: number;
  label?: string;
  unit?: string;
}

const GoalProgressCard: React.FC<GoalProgressCardProps> = ({
  current,
  target,
  bonusAmount = 200,
  label = "Today's Goal / Api not Available",
  unit = 'Deliveries',
}) => {
  const [animatedWidth] = React.useState(() => new Animated.Value(0));
  const progress = Math.max(0, Math.min(1, current / target));

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: progress,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [progress, animatedWidth]);

  const widthInterpolated = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <LinearGradient
      colors={['#00B894', '#00A884']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.card}
    >
      {/* decorative target rings, bottom-right */}
      <View style={styles.ringsWrapper}>
        <View style={[styles.ring, { width: 90, height: 90, borderRadius: 45 }]} />
        <View style={[styles.ring, { width: 60, height: 60, borderRadius: 30 }]} />
        <View style={[styles.ring, { width: 30, height: 30, borderRadius: 15 }]} />
      </View>

      <Text style={styles.title}>{label}</Text>

      <View style={styles.countRow}>
        <Text style={styles.currentCount}>{current}</Text>
        <Text style={styles.targetCount}> / {target} {unit}</Text>
      </View>

      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: widthInterpolated }]} />
      </View>

      <Text style={styles.bonusText}>
        Bonus ₹{bonusAmount} unlocks at {target} orders!
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 18,
    overflow: 'hidden',
  },
  ringsWrapper: {
    position: 'absolute',
    right: -10,
    bottom: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  currentCount: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 34,
  },
  targetCount: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 3,
  },
  track: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  fill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  bonusText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default GoalProgressCard;