import { expect } from '@playwright/test';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { filled, nextReport, textsOf } from './helpers/page.helper';
import { test } from './helpers/test.helper';

const ID = expect.stringMatching(/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/);
const TONIGHT = 'city=sampletown&date=2027-01-13&for=evening&budget=200&people=2&want=eat';

/** This machine under another name (playwright.config.ts): for a browser only "localhost" is as safe as https. */
const NOT_SECURE = 'phone.test';

for (const language of allLanguages()) {
  const { city, form, gem, plan, purpose, stop } = textsOf(language);

  test.describe(`What people report, in "${language}"`, () => {
    test('Given who has only a keyboard, When they report a gem, Then the api has it, and the phone remembers it', async ({
      context,
      page,
    }) => {
      await page.goto(pageAddress(language, '/report?city=sampletown'));
      await page.getByRole('button', { name: gem.localYes }).press('Enter');
      const name = page.getByRole('textbox', { name: gem.name });
      await name.pressSequentially('oste s');
      await page.getByRole('button', { name: 'Osteria del Sole' }).press('Enter');
      // What they were on is not there any more: they go on from the place that took its place.
      await expect(page.getByRole('group', { name: 'Osteria del Sole' })).toBeFocused();
      await page.getByRole('button', { name: purpose.bar }).press('Space');

      const report = nextReport(page);
      await page.getByRole('button', { name: gem.send }).press('Enter');

      expect(await report).toEqual({ kind: 'gem', id: ID, city: 'sampletown', place: 'n12', purposes: ['bar'] });
      await expect(page.getByText(filled(gem.thanks, { name: 'Osteria del Sole' }))).toBeVisible();
      await expect(name).toHaveValue('');

      await page.reload();
      await expect(page.getByRole('listitem')).toContainText(['Osteria del Sole']);
      await expect(page.getByRole('listitem')).toContainText([gem.tonight]);
      expect(await context.cookies()).toEqual([]);
    });

    test('Given a place that is closed tonight, When somebody says it and leaves, Then it is not proposed to them again', async ({
      page,
    }) => {
      await page.goto(pageAddress(language, `/plan?${TONIGHT}&n=1`));
      await page.getByRole('button', { name: 'Trattoria Alfa' }).click();
      await page.getByRole('button', { name: stop.wasClosed }).click();
      await expect(page.getByRole('button', { name: 'Pizzeria Beta' })).toBeVisible();

      // They put the phone away: it does not wait to know whether it was a mistake.
      const report = nextReport(page);
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

      expect(await report).toEqual({
        kind: 'closure',
        id: ID,
        city: 'sampletown',
        place: 'trattoria',
        date: '2027-01-13',
        at: 1200,
      });
      await expect(page.getByRole('button', { name: stop.wasNotClosed })).toHaveCount(0);

      await page.getByRole('link', { name: plan.all }).click();
      await expect(page.locator('a[href*="/plan?"]:visible').first()).toBeVisible();
      await expect(page.getByText('Trattoria Alfa').filter({ visible: true })).toHaveCount(0);
    });

    test('Given an address without https, as on a network at home, When somebody reports something, Then the api has it', async ({
      baseURL,
      page,
    }) => {
      const site = baseURL?.replace('localhost', NOT_SECURE) ?? '';

      await page.goto(`${site}${pageAddress(language, `/plan?${TONIGHT}&n=1`)}`);
      expect(await page.evaluate(() => isSecureContext)).toBe(false);
      await page.getByRole('button', { name: 'Trattoria Alfa' }).click();

      const report = nextReport(page);
      await page.getByRole('button', { name: stop.wasClosed }).click();
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

      expect(await report).toMatchObject({ kind: 'closure', id: ID, place: 'trattoria' });
    });

    test('Given a city that is not ready, When somebody asks for it, Then the api has it, and the page says so', async ({
      page,
    }) => {
      await page.goto(pageAddress(language, '/'));
      await page.getByRole('button', { name: `${form.city}: ` }).click();
      await page.getByRole('textbox', { name: city.search }).fill('lisb');
      await page.getByRole('button', { name: /^Lisb/ }).press('Enter');
      await expect(page.getByRole('group', { name: /^Lisb/ })).toBeFocused();

      const report = nextReport(page);
      await page.getByRole('button', { name: city.ask }).press('Enter');

      expect(await report).toEqual({ kind: 'city', id: ID, city: 'n2' });
      await expect(page.getByText(city.asked)).toBeVisible();
      await expect(page.getByRole('group', { name: /^Lisb/ })).toBeFocused();
    });
  });
}
