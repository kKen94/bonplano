import { cssVariable } from '@/helpers/css-palette.helper';
import type { PaletteToken } from '@/models/palette.model';
import { PALETTE_TOKENS } from '@/theme/palettes';

/** The palette that names the variables instead of the colours. */
export const CSS_PALETTE: Readonly<Record<PaletteToken, string>> = Object.fromEntries(
  PALETTE_TOKENS.map(token => [token, `var(${cssVariable(token)})`]),
) as Record<PaletteToken, string>;
