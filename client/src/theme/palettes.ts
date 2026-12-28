import type { Palette, PaletteToken } from '../models/palette.model.ts';
import type { Scheme } from '../models/scheme.model.ts';

/** What does not change between the two schemes: the main button, what is picked and the three sections. */
const SHARED = {
  accent: '#ffb07c',
  onAccent: '#1b3049',
  chosen: '#ffcda9',
  onChosen: '#1b3049',
  tag: '#cfe4fb',
  onTag: '#1b3049',
  eat: '#ffc9d5',
  onEat: '#7a1330',
  sleep: '#ccd8ff',
  onSleep: '#22358a',
  fun: '#ffdfa3',
  onFun: '#663a00',
  eatBar: '#f0527c',
  sleepBar: '#6b84f5',
} as const;

/** Salmon with night-blue text by day, night blue with salmon buttons by night. The specs check every contrast. */
export const PALETTES: Readonly<Record<Scheme, Palette>> = {
  light: {
    ...SHARED,
    ground: '#fff0e4',
    card: '#ffffff',
    well: '#ffeee1',
    input: '#ffffff',
    line: '#f3d6c3',
    ink: '#1b3049',
    soft: '#55617a',
    link: '#1f5c93',
    offer: '#dcebfb',
    ring: '#cf6b30',
    funBar: '#ca7410',
    ridesBar: '#8a7b87',
  },
  dark: {
    ...SHARED,
    ground: '#0f1d2c',
    card: '#192b3f',
    well: '#27415b',
    input: '#0f1d2c',
    line: '#2f4863',
    ink: '#eef6fd',
    soft: '#a7bfd7',
    link: '#9fd0fb',
    offer: '#243f5b',
    // On the dark cards what is picked stands out by itself.
    ring: '#ffcda9',
    funBar: '#d8831a',
    ridesBar: '#a698a4',
  },
};

export const PALETTE_TOKENS = Object.keys(PALETTES.light) as PaletteToken[];
