import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { textsOf } from './helpers/page.helper';

for (const language of allLanguages()) {
  const { home, notFound } = textsOf(language);

  test.describe(`An address without a page, in "${language}"`, () => {
    test('Given its page, When it opens, Then it says so in its language, and leads to the first page', async ({
      page,
    }) => {
      await page.goto(pageAddress(language, '/+not-found'));

      await expect(page).toHaveTitle(notFound.title);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(notFound.title);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id }) => id)).toEqual([]);

      await page.getByRole('link', { name: notFound.back }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(home.title);
      await expect(page).toHaveURL(pageAddress(language, '/'));
    });

    test('Given its page, When it arrives, Then its title is there before any script', async ({ request }) => {
      const answer = await request.get(pageAddress(language, '/+not-found'));

      expect(await answer.text()).toContain(`<title>${notFound.title}</title>`);
    });

    test('Given the list of the pages that Expo draws for who develops, When it is asked for, Then it is not there', async ({
      request,
    }) => {
      const answer = await request.get(pageAddress(language, '/_sitemap'));

      expect(answer.status()).toBe(404);
    });
  });
}
