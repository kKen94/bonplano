import { getLocales } from 'expo-localization';
import { pickLanguage } from '@/helpers/language.helper';
import type { Language } from '@/models/language.model';

/** The language of the app on a phone: the first of the phone's languages that the app speaks. */
export function appLanguage(): Language {
  return pickLanguage(getLocales().map(({ languageTag }) => languageTag));
}
