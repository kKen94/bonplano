import { BASE_LANGUAGE, LANGUAGE_NAMES } from '../constants/languages.ts';
import type { Language } from '../models/language.model.ts';

function isLanguage(value: string): value is Language {
  return Object.hasOwn(LANGUAGE_NAMES, value);
}

/** Every language of the app, the base one first. */
export function allLanguages(): Language[] {
  return Object.keys(LANGUAGE_NAMES)
    .filter(isLanguage)
    .sort((one, other) => Number(other === BASE_LANGUAGE) - Number(one === BASE_LANGUAGE));
}

/**
 * Chooses the language of the app among the ones a person reads.
 *
 * @param wanted their languages, the favourite one first, with or without a region: "it" or "it-IT".
 * @returns the first one that the app speaks, or the base language.
 */
export function pickLanguage(wanted: readonly string[]): Language {
  return wanted.map(tag => tag.toLowerCase().replace(/-.*$/, '')).find(isLanguage) ?? BASE_LANGUAGE;
}

/**
 * Reads the language a site is being built in: there is one build per language (ADR 0008).
 *
 * @param value what `EXPO_PUBLIC_LANGUAGE` holds; nothing means the base language.
 * @returns the language.
 * @throws when the app has no texts in it: a site half in one language and half in another would go online unseen.
 */
export function readSiteLanguage(value: string | undefined): Language {
  if (value === undefined || value === '') {
    return BASE_LANGUAGE;
  }

  if (!isLanguage(value)) {
    throw new Error(`The app has no texts in "${value}": it speaks ${allLanguages().join(', ')}.`);
  }

  return value;
}

/**
 * Says where a page of the site is, in one language: the base one is at the root, the others in a folder each.
 *
 * @param language the language of the page.
 * @param path the page, as the app calls it, for example "/".
 * @returns its address, without the domain.
 */
export function pageAddress(language: Language, path: string): string {
  return language === BASE_LANGUAGE ? path : `/${language}${path}`;
}
