import { type ComponentRef, type RefObject, useRef } from 'react';
import type { Text } from 'react-native';

/**
 * Where to put the title of a page. A phone tells by itself who hears it that a page has opened. On the web it is
 * use-page-focus.web.ts.
 */
export function usePageFocus(): RefObject<ComponentRef<typeof Text> | null> {
  return useRef<ComponentRef<typeof Text>>(null);
}
