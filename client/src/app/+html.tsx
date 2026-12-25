import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren, ReactElement } from 'react';
import { BASE_LANGUAGE } from '@/constants/languages';
import { paletteStyles } from '@/helpers/css-palette.helper';
import { languageScript } from '@/helpers/language-choice.helper';
import { pageAddress } from '@/helpers/language.helper';
import { appLanguage } from '@/i18n/app-language';
import { PALETTES } from '@/theme/palettes';

/** The HTML around every page of the site, written when the site is built. iOS and Android never see it. */
export default function Html({ children }: PropsWithChildren): ReactElement {
  // Expo's own pieces: the styles and the title in the head, the fonts and the scripts at the end of the body. Without
  // them the page is drawn, and never comes alive.
  const { bodyAttributes, bodyNodes, headNodes, htmlAttributes } = useServerDocumentContext();
  const language = appLanguage();
  // The server that `npm start` runs has the pages of one language only: there would be nothing at the other address.
  const choosesLanguage = language === BASE_LANGUAGE && process.env.NODE_ENV !== 'development';

  return (
    <html lang={language} {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {choosesLanguage ? <script>{languageScript()}</script> : null}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href={pageAddress(language, '/manifest.webmanifest')} />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={PALETTES.light.ground} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={PALETTES.dark.ground} />
        <ScrollViewStyleReset />
        <style>{paletteStyles()}</style>
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
