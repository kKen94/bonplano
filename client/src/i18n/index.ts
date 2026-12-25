import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { BASE_LANGUAGE } from '@/constants/languages';
import type { Language } from '@/models/language.model';
import { appLanguage } from './app-language';
import en from './en.json';
import it from './it.json';

/** The texts. A language without one of the English keys is a type error; the specs compare the rest. */
const TEXTS = {
  en: { translation: en },
  it: { translation: it },
} as const satisfies Record<Language, { translation: typeof en }>;

// The texts are in the bundle, so nothing is waited for: the first page is drawn with its words.
void i18next.use(initReactI18next).init({
  lng: appLanguage(),
  fallbackLng: BASE_LANGUAGE,
  resources: TEXTS,
  initAsync: false,
  // React already escapes what it draws.
  interpolation: { escapeValue: false },
});

export default i18next;
