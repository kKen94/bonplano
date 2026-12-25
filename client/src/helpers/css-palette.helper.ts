import type { Palette } from '@/models/palette.model';
import { PALETTES } from '@/theme/palettes';

type Token = keyof Palette;

const TOKENS = Object.keys(PALETTES.light) as Token[];

function variableName(token: Token): string {
  return `--${token.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`;
}

function declarations(palette: Palette): string {
  return TOKENS.map(token => `${variableName(token)}:${palette[token]}`).join(';');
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
    `body{background:var(${variableName('ground')})}`,
  ].join('');
}

/** The palette that names the variables instead of the colours. */
export const CSS_PALETTE: Readonly<Record<Token, string>> = Object.fromEntries(
  TOKENS.map(token => [token, `var(${variableName(token)})`]),
) as Record<Token, string>;
