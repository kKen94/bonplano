import { expect } from '@playwright/test';
import { PRODUCT_NAME } from '../src/constants/product';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { test } from './helpers/test.helper';

for (const language of allLanguages()) {
  const address = pageAddress(language, '/');

  test.describe(`The first page in "${language}"`, () => {
    test('Given fonts that never arrive, When the page is drawn, Then its words are there, without serifs', async ({
      page,
    }) => {
      await page.route('**/*.ttf', route => route.abort());
      await page.goto(address);
      const title = page.getByRole('heading', { level: 1 });

      await expect(title).toHaveCSS('font-family', /sans-serif$/);
      const waits = await page.evaluate(() => [...document.fonts].map(({ display }) => display));
      expect(waits.length).toBeGreaterThan(0);
      expect(waits.filter(display => display !== 'swap')).toEqual([]);
    });

    test('Given a phone that installs the site, When it reads the manifest, Then name, first page and icons are there', async ({
      page,
      request,
    }) => {
      await page.goto(address);
      const manifest = await page.locator('link[rel="manifest"]').getAttribute('href');
      const { name, lang, start_url, scope, display, icons } = (await (await request.get(String(manifest))).json()) as {
        name: string;
        lang: string;
        start_url: string;
        scope: string;
        display: string;
        icons: { src: string }[];
      };
      const touchIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
      const answers = await Promise.all(
        [start_url, touchIcon, ...icons.map(({ src }) => src)].map(url => request.get(String(url))),
      );

      expect({ name, lang, start_url, scope, display }).toEqual({
        name: PRODUCT_NAME,
        lang: language,
        start_url: address,
        // The pages of its language stay in the installed app; the others open in the browser.
        scope: address,
        display: 'standalone',
      });
      expect(answers.map(answer => answer.status())).toEqual(answers.map(() => 200));
    });
  });
}
