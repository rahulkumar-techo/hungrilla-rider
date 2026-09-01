import { useEffect, useRef } from 'react';
import {
  useSharedValue,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  withSpring,
  runOnJS,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

// Timeline constants (ms) — kept in one place so the whole sequence stays in sync.
export const TIMELINE = {
  spoonEntranceDuration: 750, // Phase 1: 700-800ms per spec
  mergeStart: 700,
  mergeDuration: 280, // Phase 2: 250-300ms per spec
  revealStart: 950,
  revealDuration: 600, // Phase 3
  shimmerStart: 1550, // Phase 4 begins once reveal has settled
  minSplashDuration: 1900, // never exit before this, even if app is ready sooner
  exitDuration: 300, // Exit animation per spec
};

const PREMIUM_EASING = Easing.bezier(0.22, 1, 0.36, 1);

interface UseSplashAnimationArgs {
  isAppReady: boolean;
  onReadyToDisplay?: () => void;
  onAnimationComplete?: () => void;
}

export function useSplashAnimation({
  isAppReady,
  onReadyToDisplay,
  onAnimationComplete,
}: UseSplashAnimationArgs) {
  // Phase 1 — spoon entrance
  const leftSpoonX = useSharedValue<number>(-width);
  const leftSpoonRot = useSharedValue<number>(-90);
  const rightSpoonX = useSharedValue<number>(width);
  const rightSpoonRot = useSharedValue<number>(90);

  // Phase 2 — merge (bounce / shine / pulse)
  const mergeScale = useSharedValue<number>(1);
  const shineOpacity = useSharedValue<number>(0);
  const shineScale = useSharedValue<number>(0.6);

  // Phase 3 — logo reveal (width reveal + opacity + translateX, no plain fade)
  const containerX = useSharedValue<number>(0);
  const revealWidth = useSharedValue<number>(0); // 0 -> 1 (percentage driven via interpolation in the component)
  const textOpacity = useSharedValue<number>(0);
  const textX = useSharedValue<number>(-16);

  // Phase 4 — shimmer loading sweep
  const shimmerX = useSharedValue<number>(-1); // -1 -> 2, interpolated to pixel range in component

  // Exit — fade + scale down, then hand off to parent
  const exitOpacity = useSharedValue<number>(1);
  const exitScale = useSharedValue<number>(1);

  const hasExited = useRef(false);

  useEffect(() => {
    // The native splash and this custom splash share the same background,
    // so it's safe to reveal this layer the instant it mounts — no flash.
    onReadyToDisplay?.();

    // Phase 1: snappy entrance — higher damping/stiffness prevents long spring oscillations
    const entranceConfig = { damping: 20, stiffness: 140 };
    leftSpoonX.value = withSpring(0, entranceConfig);
    leftSpoonRot.value = withSpring(45, entranceConfig);
    rightSpoonX.value = withSpring(0, entranceConfig);
    rightSpoonRot.value = withSpring(-45, entranceConfig);

    // Phase 2: merge — tiny bounce + metallic shine + scale pulse
    mergeScale.value = withDelay(
      TIMELINE.mergeStart,
      withSequence(
        withTiming(1.18, { duration: TIMELINE.mergeDuration * 0.45, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: TIMELINE.mergeDuration * 0.55, easing: Easing.out(Easing.back(2)) }),
      ),
    );
    shineOpacity.value = withDelay(
      TIMELINE.mergeStart,
      withSequence(
        withTiming(1, { duration: 60 }),
        withTiming(0, { duration: TIMELINE.mergeDuration - 60 }),
      ),
    );
    shineScale.value = withDelay(
      TIMELINE.mergeStart,
      withSequence(
        withTiming(1.6, { duration: TIMELINE.mergeDuration, easing: Easing.out(Easing.quad) }),
        withTiming(0.6, { duration: 0 }),
      ),
    );

    // Phase 3: crossed spoons shift left while the wordmark is "drawn" out
    // from behind them — width reveal + opacity + translateX, not a plain fade.
    containerX.value = withDelay(
      TIMELINE.revealStart,
      withTiming(-55, { duration: TIMELINE.revealDuration, easing: PREMIUM_EASING }),
    );
    revealWidth.value = withDelay(
      TIMELINE.revealStart,
      withTiming(1, { duration: TIMELINE.revealDuration, easing: PREMIUM_EASING }),
    );
    textOpacity.value = withDelay(
      TIMELINE.revealStart + 80,
      withTiming(1, { duration: TIMELINE.revealDuration - 80 }),
    );
    textX.value = withDelay(
      TIMELINE.revealStart + 80,
      withTiming(0, { duration: TIMELINE.revealDuration - 80, easing: PREMIUM_EASING }),
    );

    // Phase 4: shimmer sweep, loops until we're told to exit
    shimmerX.value = withDelay(
      TIMELINE.shimmerStart,
      withRepeat(
        withTiming(2, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
        -1,
        false,
      ),
    );

    return () => {
      cancelAnimation(leftSpoonX);
      cancelAnimation(leftSpoonRot);
      cancelAnimation(rightSpoonX);
      cancelAnimation(rightSpoonRot);
      cancelAnimation(mergeScale);
      cancelAnimation(shineOpacity);
      cancelAnimation(shineScale);
      cancelAnimation(containerX);
      cancelAnimation(revealWidth);
      cancelAnimation(textOpacity);
      cancelAnimation(textX);
      cancelAnimation(shimmerX);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function runExit() {
    if (hasExited.current) return;
    hasExited.current = true;
    cancelAnimation(shimmerX);
    cancelAnimation(shineScale);

    exitScale.value = withTiming(0.92, {
      duration: TIMELINE.exitDuration,
      easing: Easing.in(Easing.quad),
    });
    exitOpacity.value = withTiming(
      0,
      { duration: TIMELINE.exitDuration, easing: Easing.in(Easing.quad) },
      (finished) => {
        if (finished) runOnJS(finishExit)();
      },
    );
  }

  function finishExit() {
    onAnimationComplete?.();
  }

  // Drive the exit off real app-readiness instead of a fixed timer, but never
  // cut the entrance/reveal choreography short if the app becomes ready early.
  useEffect(() => {
    if (!isAppReady) return;

    const elapsed = TIMELINE.minSplashDuration;
    const timer = setTimeout(() => {
      runExit();
    }, elapsed);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAppReady]);

  return {
    leftSpoonX,
    leftSpoonRot,
    rightSpoonX,
    rightSpoonRot,
    mergeScale,
    shineOpacity,
    shineScale,
    containerX,
    revealWidth,
    textOpacity,
    textX,
    shimmerX,
    exitOpacity,
    exitScale,
  };
}