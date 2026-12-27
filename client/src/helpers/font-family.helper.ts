import { Platform } from 'react-native';
import type { FontName } from '@/models/font-name.model';

/** Without the second name, a browser that waits for a font, or never gets it, writes with serifs. */
export function fontFamily(name: FontName): string {
  return Platform.OS === 'web' ? `${name}, sans-serif` : name;
}
