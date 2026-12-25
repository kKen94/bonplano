import { readSiteLanguage } from '@/helpers/language.helper';
import type { Language } from '@/models/language.model';

/** The language of the site: each one has its own pages, already written in it (ADR 0008). */
export function appLanguage(): Language {
  return readSiteLanguage(process.env.EXPO_PUBLIC_LANGUAGE);
}
