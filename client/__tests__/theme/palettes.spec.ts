import type { Palette } from '@/models/palette.model';
import type { Scheme } from '@/models/scheme.model';
import { PALETTES } from '@/theme/palettes';

/** The least contrast WCAG 2.2 AA asks of a text. */
const TEXT_CONTRAST = 4.5;

/** Every text of the app, with what can be behind it. */
const PAIRS: readonly (readonly [keyof Palette, keyof Palette])[] = [
  ['ink', 'ground'],
  ['ink', 'card'],
  ['ink', 'well'],
  ['ink', 'input'],
  ['ink', 'offer'],
  ['soft', 'ground'],
  ['soft', 'card'],
  ['soft', 'input'],
  ['link', 'ground'],
  ['link', 'card'],
  ['link', 'input'],
  ['onAccent', 'accent'],
  ['onEat', 'eat'],
  ['onSleep', 'sleep'],
  ['onFun', 'fun'],
];

function luminance(color: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map(at => {
    const channel = Number.parseInt(color.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(one: string, other: string): number {
  const [darker = 0, lighter = 0] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (lighter + 0.05) / (darker + 0.05);
}

describe.each<Scheme>(['light', 'dark'])('the %s palette', scheme => {
  it.each(PAIRS)('Given %s on %s, When it is read, Then the contrast is enough', (text, behind) => {
    const palette = PALETTES[scheme];

    expect(contrast(palette[text], palette[behind])).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});
