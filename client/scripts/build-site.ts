import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { PRODUCT_NAME } from '../src/constants/product.ts';
import { allLanguages, pageAddress } from '../src/helpers/language.helper.ts';
import type { Language } from '../src/models/language.model.ts';
import { PALETTES } from '../src/theme/palettes.ts';

interface Texts {
  readonly home: { readonly description: string };
}

/** What a phone reads when somebody installs the site: its name, its icon and the page it opens with. */
function manifest(language: Language): string {
  const texts = JSON.parse(readFileSync(`src/i18n/${language}.json`, 'utf8')) as Texts;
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

// One build per language (ADR 0008): the base one first, at the root of the site, because each build empties its folder.
for (const language of allLanguages()) {
  const folder = `dist${pageAddress(language, '/')}`;

  // Without --clear, the name and the address in app.config.ts can be those of the build before: Metro keeps them.
  execFileSync('expo', ['export', '--platform', 'web', '--output-dir', folder, '--clear'], {
    env: { ...process.env, EXPO_PUBLIC_LANGUAGE: language },
    stdio: 'inherit',
  });
  writeFileSync(`${folder}manifest.webmanifest`, manifest(language));
}
