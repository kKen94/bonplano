import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { BASE_LANGUAGE } from '../src/constants/languages.ts';
import { PRODUCT_NAME } from '../src/constants/product.ts';
import { allLanguages, pageAddress } from '../src/helpers/language.helper.ts';
import type { Language } from '../src/models/language.model.ts';
import { PALETTES } from '../src/theme/palettes.ts';
import { copyCities } from './helpers/copy-cities.helper.ts';

/** What a phone reads when somebody installs the site: its name, its icon and the page it opens with. */
function manifest(language: Language): string {
  const texts = JSON.parse(readFileSync(`src/i18n/${language}.json`, 'utf8')) as {
    readonly home: { readonly description: string };
  };
  const start = pageAddress(language, '/');

  return JSON.stringify({
    name: PRODUCT_NAME,
    short_name: PRODUCT_NAME,
    description: texts.home.description,
    lang: language,
    id: start,
    start_url: start,
    scope: start,
    display: 'standalone',
    background_color: PALETTES.light.ground,
    theme_color: PALETTES.light.ground,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  });
}

copyCities();

// One build per language (ADR 0008): the base one first, at the root of the site, because each build empties its folder.
for (const language of allLanguages()) {
  const folder = `dist${pageAddress(language, '/')}`;

  // Without --clear, the name and the address in app.config.ts can be those of the build before: Metro keeps them.
  execFileSync('expo', ['export', '--platform', 'web', '--output-dir', folder, '--clear'], {
    env: { ...process.env, EXPO_PUBLIC_LANGUAGE: language },
    stdio: 'inherit',
  });
  writeFileSync(`${folder}manifest.webmanifest`, manifest(language));
  // Whoever serves the site looks for this name when there is no such page, in the folder of the language and then above.
  cpSync(`${folder}+not-found.html`, `${folder}404.html`);

  if (language !== BASE_LANGUAGE) {
    // The cities are the same in every language, and every page reads them at the root.
    rmSync(`${folder}cities`, { recursive: true });
  }
}
