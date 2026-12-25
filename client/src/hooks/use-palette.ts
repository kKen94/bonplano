import { useColorScheme } from 'react-native';
import type { Palette } from '@/models/palette.model';
import { PALETTES } from '@/theme/palettes';

/**
 * The colours to draw with, on iOS and Android. On the web it is use-palette.web.ts.
 *
 * @returns the palette of the scheme the phone is in, light when it does not say.
 */
export function usePalette(): Palette {
  return PALETTES[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
