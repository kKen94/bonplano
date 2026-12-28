import { useFocusEffect, useRouter } from 'expo-router';
import { type ComponentRef, type RefObject, useCallback, useRef } from 'react';
import type { Text } from 'react-native';

/**
 * Moves who uses a keyboard, or hears the page, along with the pages: a browser does it when it loads one, and here it
 * loads none. A page that opens starts from its title; when somebody comes back, they are where they left it.
 *
 * @returns where to put the title of the page.
 */
export function usePageFocus(): RefObject<ComponentRef<typeof Text> | null> {
  const titleRef = useRef<ComponentRef<typeof Text>>(null);
  const leftRef = useRef<Element | null>(null);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const title: unknown = titleRef.current;

      if (leftRef.current instanceof HTMLElement) {
        leftRef.current.focus({ preventScroll: true });
      } else if (router.canGoBack() && title instanceof HTMLElement) {
        // A title can be reached this way only: it is not one more stop for who moves with the keyboard.
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      }

      return () => {
        leftRef.current = document.activeElement;
      };
    }, [router]),
  );

  return titleRef;
}
