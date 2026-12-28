import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import { SWING } from '@/constants/swing';

/**
 * Something that swings from side to side for as long as it is on the page. Who asked their phone for less movement sees
 * it still.
 *
 * @returns how far it is, from -1 on one side to 1 on the other.
 */
export function useSwing(): Animated.Value {
  const [position] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const swingTo = (toValue: number): Animated.CompositeAnimation =>
      Animated.timing(position, {
        toValue,
        duration: SWING.duration,
        easing: Easing.inOut(time => Easing.sin(time)),
        // The web has no such driver, and says so every time.
        useNativeDriver: false,
      });
    const swing = Animated.loop(Animated.sequence([swingTo(1), swingTo(-1)]));
    let isGone = false;

    void AccessibilityInfo.isReduceMotionEnabled().then(isStill => {
      if (!isStill && !isGone) {
        swing.start();
      }
    });

    return () => {
      isGone = true;
      swing.stop();
    };
  }, [position]);

  return position;
}
