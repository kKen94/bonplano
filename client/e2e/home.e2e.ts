import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LANGUAGE_NAMES } from '../src/constants/languages';
import { PRODUCT_NAME } from '../src/constants/product';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { cutOff, openFirstPage, textsOf } from './helpers/page.helper';

/** Every phrase of a language, whatever its key. */
function phrases(texts: object): string[] {
  return Object.values(texts).flatMap(value => (typeof value === 'string' ? value : phrases(value as object)));
}

for (const language of allLanguages()) {
  const address = pageAddress(language, '/');
  const texts = textsOf(language);

  test.describe(`The first page in "${language}"`, () => {
    test('Given the site, When it is used, Then it breaks nothing and asks nobody else for anything', async ({
      baseURL,
      context,
      page,
    }) => {
      const problems: string[] = [];
      const elsewhere: string[] = [];
      page.on('console', message => {
        if (message.type() === 'error' || message.type() === 'warning') {
          problems.push(message.text());
        }
      });
      page.on('pageerror', error => problems.push(error.message));
      page.on('request', request => {
        if (!request.url().startsWith(String(baseURL)) && !request.url().startsWith('data:')) {
          elsewhere.push(request.url());
        }
      });

      const field = await openFirstPage(page, language);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(texts.home.title);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await field.click();
      await page.keyboard.type('150');
      await page.getByRole('button', { name: texts.budget.more }).click();
      await expect(field).toHaveValue('160');
      await page.waitForLoadState('networkidle');

      expect(elsewhere).toEqual([]);
      // A page can also open a connection without asking for anything yet.
      await expect(page.locator('link[rel="preconnect"], link[rel="dns-prefetch"]')).toHaveCount(0);
      expect(await context.cookies()).toEqual([]);
      expect(problems).toEqual([]);
    });

    test('Given its words, When they are read one by one, Then they all come from the texts of its language', async ({
      page,
    }) => {
      await openFirstPage(page, language);

      const words = await page.evaluate(() => {
        const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, node =>
          node.parentElement?.closest('script, style, noscript') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
        );
        const found: string[] = [];
        while (nodes.nextNode()) {
          found.push(nodes.currentNode.textContent ?? '');
        }
        document
          .querySelectorAll('[aria-label]')
          .forEach(element => found.push(element.getAttribute('aria-label') ?? ''));

        return found.map(text => text.trim()).filter(text => /\p{L}/u.test(text));
      });
      const known = [...phrases(texts), PRODUCT_NAME, ...Object.values(LANGUAGE_NAMES)];

      expect(words).toContain(texts.home.everything);
      expect(words.filter(text => !known.includes(text))).toEqual([]);
    });

    test('Given a language with longer words, When the page is written in it, Then nothing is cut', async ({
      page,
    }) => {
      await openFirstPage(page, language);

      // An invented language, with accents and half as long again: German or Finnish would do the same to the page.
      await page.evaluate(() => {
        const nodes = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
        while (nodes.nextNode()) {
          const text = nodes.currentNode.textContent ?? '';
          nodes.currentNode.textContent = text.replace(
            /\p{L}{2,}/gu,
            word => word + 'ëř'.repeat(Math.ceil(word.length / 4)),
          );
        }
      });

      expect(await cutOff(page)).toEqual([]);
    });

    test('Given the page, When it is checked for accessibility, Then nothing is found', async ({ page }) => {
      await page.goto(address);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      const { violations } = await new AxeBuilder({ page }).analyze();

      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.html).join(' ')}`)).toEqual([]);
    });

    test('Given a finger, When it looks for something to tap, Then everything is at least 44 points high and wide', async ({
      page,
    }) => {
      await openFirstPage(page, language);
      const sizes = await page
        .locator('main :is(a, button, input)')
        .evaluateAll(elements => elements.map(element => element.getBoundingClientRect()));

      expect(sizes.length).toBeGreaterThan(3);
      expect(sizes.filter(({ height, width }) => height < 44 || width < 44)).toEqual([]);
    });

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
