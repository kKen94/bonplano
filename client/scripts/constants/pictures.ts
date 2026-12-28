import { PALETTES } from '../../src/theme/palettes.ts';
import type { Icon, LogoLook } from '../models/logo.model.ts';

const COLOURED = { paper: '#ffe2cf', body: PALETTES.light.accent, light: '#ffffff' } as const;
const ONE_COLOUR = { paper: '#fff', body: '#fff', light: 'none' } as const;

const NIGHT = PALETTES.light.ink;

/** How much of its square the sweet takes: less where Android may cut the icon into a circle. */
const WHOLE = 0.94;
const INSIDE_A_CIRCLE = 0.8;

/** The logo, with its corners. */
export const LOGO: LogoLook = { sweet: COLOURED, ground: NIGHT, scale: WHOLE, corner: 14 };

export const ICONS: readonly Icon[] = [
  { file: 'assets/icon.png', size: 1024, sweet: COLOURED, ground: NIGHT, scale: WHOLE },
  { file: 'assets/icon-front.png', size: 1024, sweet: COLOURED, ground: 'none', scale: INSIDE_A_CIRCLE },
  { file: 'assets/icon-one-colour.png', size: 1024, sweet: ONE_COLOUR, ground: 'none', scale: INSIDE_A_CIRCLE },
  { file: 'assets/splash.png', size: 1024, ...LOGO },
  { file: 'public/apple-touch-icon.png', size: 180, sweet: COLOURED, ground: NIGHT, scale: WHOLE },
  { file: 'public/icon-192.png', size: 192, sweet: COLOURED, ground: NIGHT, scale: INSIDE_A_CIRCLE },
  { file: 'public/icon-512.png', size: 512, sweet: COLOURED, ground: NIGHT, scale: INSIDE_A_CIRCLE },
];

/** The drawings of the app as pictures: their side in pixels, enough for the largest one on the sharpest screens. */
export const LINE_ICON_SIZE = 216;

/** What a browser wants to be told of the site's files, by how their names end. */
export const MIME: Readonly<Record<string, string>> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
};

/** The phone in the picture of the README. */
export const PHONE = { width: 360, height: 760 } as const;
