import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { EVERYTHING, siteFiles } from '../__tests__/fixtures/city.fixture';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { textsOf } from './helpers/page.helper';
import { test } from './helpers/test.helper';

for (const language of allLanguages()) {
  const { broken, form, home, loading, notFound, plans } = textsOf(language);

  test.describe(`A page that breaks, in "${language}"`, () => {
    test('Given places written wrong, When somebody looks for a plan, Then the page says that it broke, and the ways out work', async ({
      page,
    }) => {
      const [path = '', file] =
        Object.entries(siteFiles(EVERYTHING)).find(([name]) => name.endsWith('places.json')) ?? [];
      await page.route(`**${path}`, route => route.fulfill({ json: { ...(file as object), places: [{}] } }));
      const asked = pageAddress(language, '/plans?budget=200&people=2');
      await page.goto(asked);

      const title = page.getByRole('heading', { level: 1 });
      await expect(title).toHaveText(broken.title);
      await expect(page).toHaveTitle(new RegExp(broken.title));
      await expect(page.getByRole('alert')).toHaveText(broken.why);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id }) => id)).toEqual([]);

      await page.getByRole('link', { name: notFound.back }).click();
      await expect(title).toHaveText(home.title);

      await page.goto(asked);
      await expect(title).toHaveText(broken.title);
      // Somebody has written the file again.
      await page.unroute(`**${path}`);
      await page.getByRole('button', { name: broken.again }).click();

      await expect(page.getByText(plans.recommended)).toBeVisible();
    });

    test('Given a site published again since it was opened, When somebody goes to a page whose file is no longer there, Then it says so, and loading it again shows it', async ({
      page,
    }) => {
      const oldFile = '**/_expo/static/js/web/plans-*.js';
      await page.goto(pageAddress(language, '/'));
      await page.route(oldFile, route => route.fulfill({ status: 404 }));
      await page.getByRole('link', { name: form.find }).click();

      await expect(page.getByRole('heading', { level: 1, name: broken.notArrived })).toBeVisible();
      await expect(page.getByRole('alert')).toHaveText(loading.failedWhy);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id }) => id)).toEqual([]);

      // Loaded again, the page has the names of the new files.
      await page.unroute(oldFile);
      await page.getByRole('button', { name: broken.again }).click();

      await expect(page.getByText(plans.recommended)).toBeVisible();
    });
  });
}
