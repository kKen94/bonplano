import { join } from 'node:path';
import { expect } from '@playwright/test';
import { textsOf } from './helpers/page.helper';
import { test } from './helpers/test.helper';

test.describe('With an Italian browser', () => {
  test.use({ locale: 'it-IT' });

  test('Given the address of the site, When it opens, Then it is in Italian, until English is picked', async ({
    context,
    page,
  }) => {
    await page.goto('/?from=a-friend#budget');
    await expect(page).toHaveURL('/it/?from=a-friend#budget');
    await expect(page.getByLabel(textsOf('it').budget.label)).toBeEditable();

    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(textsOf('en').home.title);

    // The next visit remembers it, and the browser keeps nothing else.
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['language']);
    expect(await context.cookies()).toEqual([]);
    await page.goto('/');
    await expect(page.getByLabel(textsOf('en').budget.label)).toBeEditable();
    await expect(page).toHaveURL('/');
  });

  test('Given a browser that keeps nothing, When English is picked, Then the page is in English', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw new Error('This browser keeps nothing.');
        },
      });
    });
    await page.goto('/');
    await expect(page).toHaveURL('/it/');

    await page.getByRole('link', { name: 'English' }).click();

    await expect(page.getByLabel(textsOf('en').budget.label)).toBeEditable();
    await expect(page).toHaveURL('/');
  });

  test('Given the page in Italian, When English is opened beside it, Then the new page is in English', async ({
    context,
    page,
  }) => {
    await page.goto('/it/');
    const opened = context.waitForEvent('page');
    await page.getByRole('link', { name: 'English' }).click({ button: 'middle' });
    const beside = await opened;

    await expect(beside.getByLabel(textsOf('en').budget.label)).toBeEditable();
    await expect(beside).toHaveURL('/');
  });

  test('Given a wrong address among the Italian ones, When the host answers in English, Then it stays there', async ({
    page,
  }) => {
    await page.route('**/it/nowhere', route =>
      route.fulfill({ path: join(import.meta.dirname, '../dist/+not-found.html'), status: 404 }),
    );

    await page.goto('/it/nowhere');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(textsOf('en').notFound.title);
    await expect(page).toHaveURL('/it/nowhere');
  });
});
