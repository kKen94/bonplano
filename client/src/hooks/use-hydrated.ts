import { useSyncExternalStore } from 'react';
import { neverChanges } from '@/helpers/never-changes.helper';

/**
 * Whether the page answers to who uses it. On the web a page is drawn before its code arrives: until then, what is
 * typed or tapped goes nowhere. On iOS and Android there is no such moment.
 *
 * @returns false while the page is only drawn, then true.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}
