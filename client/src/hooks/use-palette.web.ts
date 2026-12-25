import { CSS_PALETTE } from '@/helpers/css-palette.helper';
import type { Palette } from '@/models/palette.model';

/**
 * The colours to draw with, on the web: variables, which the page's style sheet sets for both schemes.
 *
 * @returns the palette of CSS variables, the same in both schemes.
 */
// eslint-disable-next-line @eslint-react/no-unnecessary-use-prefix -- It replaces use-palette.ts, which needs a hook.
export function usePalette(): Palette {
  return CSS_PALETTE;
}
