import type { ExpoConfig } from 'expo/config';
import { PRODUCT_NAME, PRODUCT_SLUG } from './src/constants/product.ts';
import { allLanguages, pageAddress, readSiteLanguage } from './src/helpers/language.helper.ts';
import { PALETTES } from './src/theme/palettes.ts';

/** The folder of the site in this language: "" for the base one, "/it" for Italian (ADR 0008). */
const baseUrl = pageAddress(readSiteLanguage(process.env.EXPO_PUBLIC_LANGUAGE), '');

const config: ExpoConfig = {
  name: PRODUCT_NAME,
  slug: PRODUCT_SLUG,
  scheme: PRODUCT_SLUG,
  version: '0.0.0',
  icon: './assets/icon.png',
  // The app follows the phone: light or dark, upright or on its side.
  userInterfaceStyle: 'automatic',
  orientation: 'default',
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/icon-front.png',
      monochromeImage: './assets/icon-one-colour.png',
      backgroundColor: PALETTES.light.ink,
    },
  },
  web: {
    // One HTML file per page, ready to be read: any static host serves it (ADR 0004).
    output: 'static',
  },
  plugins: [
    // Expo's list of the pages is for who develops: it does not go online.
    ['expo-router', { sitemap: false }],
    // The languages a person can pick for this app alone, in the settings of the phone.
    ['expo-localization', { supportedLocales: allLanguages() }],
    [
      'expo-splash-screen',
      {
        image: './assets/splash.png',
        imageWidth: 160,
        backgroundColor: PALETTES.light.ground,
        dark: { backgroundColor: PALETTES.dark.ground },
      },
    ],
  ],
  experiments: {
    baseUrl,
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
