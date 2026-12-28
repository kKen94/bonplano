import type en from '@/i18n/en.json';

/** What the texts call a kind of place, or of event. */
export type KindWord = `kind.${keyof typeof en.kind}` | `cuisine.${keyof typeof en.cuisine}`;
