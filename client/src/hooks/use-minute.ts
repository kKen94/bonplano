import { useSyncExternalStore } from 'react';
import { followClock, thisMinute } from '@/helpers/clock.helper';

/**
 * The clock, for what depends on what time it is: whoever leaves a page open finds it right.
 *
 * @returns the moment, in milliseconds and to the minute, or null while a page of the site is written.
 */
export function useMinute(): number | null {
  return useSyncExternalStore(followClock, thisMinute, () => null);
}
