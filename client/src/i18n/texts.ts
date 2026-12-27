import type { Language } from '@/models/language.model';
import en from './en.json';
import it from './it.json';

/** The texts. A language without one of the English keys is a type error; the specs compare the rest. */
export const TEXTS = {
  en: { translation: en },
  it: { translation: it },
} as const satisfies Record<Language, { translation: typeof en }>;
