import { useState, useEffect } from "react";

interface UseTransitionLockOptions {
  /**
   * The duration of your screen navigation transition animation in milliseconds.
   * @default 180
   */
  animationDuration?: number;
  /**
   * Extra safety padding in milliseconds to allow the UI to settle after sliding.
   * @default 40
   */
  safetyBuffer?: number;
}

/**
 * A custom performance hook for React Native and Expo Router applications.
 * It prevents navigation stutter by delaying heavy computations, network queries, 
 * or massive UI rendering until the screen transition animation finishes completely.
 * 
 * @param options Configuration for animation timelines.
 * @returns boolean true if the screen transition is complete and it is safe to load heavy UI.
 */
export function useTransitionLock(options?: UseTransitionLockOptions): boolean {
  const [isTransitionComplete, setIsTransitionComplete] = useState(false);

  const animationDuration = options?.animationDuration ?? 180;
  const safetyBuffer = options?.safetyBuffer ?? 40;
  const totalDelayBudget = animationDuration + safetyBuffer;

  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | undefined;

    // 1. requestAnimationFrame waits for React Native to paint the first frame.
    // This yields the JavaScript thread to the native OS layout system.
    const frameId = requestAnimationFrame(() => {
      
      // 2. setTimeout acts as a macro-task timer that holds off heavy JS work 
      // during the critical window where the screen is actively moving/sliding.
      timerId = setTimeout(() => {
        setIsTransitionComplete(true);
      }, totalDelayBudget);
    });

    // 3. Clean up frames and timers instantly if the user backs out of the screen mid-slide.
    return () => {
      cancelAnimationFrame(frameId);
      if (timerId) clearTimeout(timerId);
    };
  }, [totalDelayBudget]);

  return isTransitionComplete;
}
