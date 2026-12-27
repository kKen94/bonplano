/** The languages of the app, each under the name it gives itself: a reader looks for their own. */
export const LANGUAGE_NAMES = { en: 'English', it: 'Italiano' } as const;

/** The language the texts are written in first. Every other one is a translation of it, and falls back to it. */
export const BASE_LANGUAGE = 'en' satisfies keyof typeof LANGUAGE_NAMES;

/** Under what name the browser keeps the language a person picked. Nothing else is kept. */
export const LANGUAGE_CHOICE = 'language';
