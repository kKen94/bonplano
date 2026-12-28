import type { Palette } from '@/models/palette.model';
import type { Scheme } from '@/models/scheme.model';
import { PALETTES } from '@/theme/palettes';

type Pair = readonly [keyof Palette, keyof Palette];

/** The least contrast WCAG 2.2 AA asks of a text, and of a shape that says something. */
const TEXT_CONTRAST = 4.5;
const SHAPE_CONTRAST = 3;

/** Every text of the app, with what can be behind it. */
const TEXTS: readonly Pair[] = [
  ['ink', 'ground'],
  ['ink', 'card'],
  ['ink', 'well'],
  ['ink', 'input'],
  ['ink', 'offer'],
  ['soft', 'ground'],
  ['soft', 'card'],
  ['soft', 'well'],
  ['soft', 'input'],
  ['link', 'ground'],
  ['link', 'card'],
  ['link', 'input'],
  ['onAccent', 'accent'],
  ['onEat', 'eat'],
  ['onSleep', 'sleep'],
  ['onFun', 'fun'],
  ['onChosen', 'chosen'],
  ['onTag', 'tag'],
];

/** The ring around what is picked, and the bar of the money, with what is around them. */
const SHAPES: readonly Pair[] = [
  ['ring', 'ground'],
  ['ring', 'card'],
  ['ring', 'well'],
  ...(['eatBar', 'sleepBar', 'funBar', 'ridesBar'] as const).flatMap((bar): Pair[] => [
    [bar, 'ground'],
    [bar, 'card'],
  ]),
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
  const palette = PALETTES[scheme];

  it.each(TEXTS)('Given %s on %s, When it is read, Then the contrast is enough', (text, behind) => {
    expect(contrast(palette[text], palette[behind])).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it.each(SHAPES)('Given %s on %s, When it is seen, Then it stands out', (shape, behind) => {
    expect(contrast(palette[shape], palette[behind])).toBeGreaterThanOrEqual(SHAPE_CONTRAST);
  });
});
