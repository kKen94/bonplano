import type { LANGUAGE_NAMES } from '../constants/languages.ts';

/** A language the app speaks. */
export type Language = keyof typeof LANGUAGE_NAMES;
