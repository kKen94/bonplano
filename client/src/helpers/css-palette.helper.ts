import type { Palette, PaletteToken } from '@/models/palette.model';
import { PALETTES, PALETTE_TOKENS } from '@/theme/palettes';

/** The CSS variable that holds a colour: `--on-accent` for `onAccent`. */
export function cssVariable(token: PaletteToken): string {
  return `--${token.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`;
}

function declarations(palette: Palette): string {
  return PALETTE_TOKENS.map(token => `${cssVariable(token)}:${palette[token]}`).join(';');
}

/**
 * The colours of a web page, as CSS variables that follow the phone by themselves. The page is written before anybody
 * opens it, so it cannot know their scheme: with the variables it is right from the first moment, without a flash.
 *
 * @returns the style sheet with the variables of both schemes, and the colour behind the page.
 */
export function paletteStyles(): string {
  return [
    `:root{color-scheme:light dark;${declarations(PALETTES.light)}}`,
    `@media (prefers-color-scheme:dark){:root{${declarations(PALETTES.dark)}}}`,
    `body{background:var(${cssVariable('ground')})}`,
  ].join('');
}
