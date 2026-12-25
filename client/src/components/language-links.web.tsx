import { usePathname } from 'expo-router';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_NAMES } from '@/constants/languages';
import { rememberLanguage } from '@/helpers/language-choice.helper';
import { allLanguages, pageAddress } from '@/helpers/language.helper';
import { usePalette } from '@/hooks/use-palette';
import { FONTS } from '@/theme/fonts';

/** The same page in the other languages, each under its own name. A browser has no setting for one site alone. */
export function LanguageLinks(): ReactElement {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const path = usePathname();

  return (
    <nav aria-label={t('language.others')}>
      {allLanguages()
        .filter(language => language !== i18n.language)
        .map(language => (
          <a
            key={language}
            href={pageAddress(language, path)}
            hrefLang={language}
            lang={language}
            onClick={() => {
              rememberLanguage(language);
            }}
            // 44 points high: a finger does not miss it.
            style={{
              color: palette.link,
              display: 'inline-block',
              fontFamily: FONTS.text,
              fontSize: 17,
              lineHeight: '44px',
            }}
          >
            {LANGUAGE_NAMES[language]}
          </a>
        ))}
    </nav>
  );
}
