import { useLocales } from 'expo-localization';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { pickLanguage } from '@/helpers/language.helper';

/** Follows the phone when its language changes and the app is open: iOS starts the app again, Android does not. */
export function useAppLanguage(): void {
  const { i18n } = useTranslation();
  const language = pickLanguage(useLocales().map(({ languageTag }) => languageTag));

  useEffect(() => {
    void i18n.changeLanguage(language);
  }, [i18n, language]);
}
