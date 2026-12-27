import { useCallback, useRef } from 'react';
import { cancelAnimation, Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { normalizeSignedAngle } from '../utils/qibla';

// Nitro Compass's Reanimated dial recipe. Native sensor fusion already filters
// the samples, so there is no second low-pass filter or permanent frame loop.
const TIMING = { duration: 80, easing: Easing.out(Easing.quad) };

const useCompassRotation = (): {
  heading: SharedValue<number>;
  onHeading: (degrees: number) => void;
  pause: () => void;
} => {
  const heading = useSharedValue(0);
  const lastTarget = useRef<number | null>(null);

  const onHeading = useCallback((degrees: number) => {
    const previous = lastTarget.current;
    // Unwrap against the last target, never synchronously read the UI thread.
    // The first fix after each resume must not animate all the way from north.
    const next = previous === null ? degrees : previous + normalizeSignedAngle(degrees - previous);
    lastTarget.current = next;
    heading.value = previous === null ? next : withTiming(next, TIMING);
  }, [heading]);

  const pause = useCallback(() => {
    cancelAnimation(heading);
    lastTarget.current = null;
  }, [heading]);

  return { heading, onHeading, pause };
};

export default useCompassRotation;
