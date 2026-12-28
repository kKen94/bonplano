import { expect } from '@playwright/test';
import { CURRENCY_SIGN } from '../src/constants/budget';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { cutOff, openFirstPage, overlapping, textsOf } from './helpers/page.helper';
import { test } from './helpers/test.helper';

for (const language of allLanguages()) {
  const { budget } = textsOf(language);

  test.describe(`The budget in "${language}"`, () => {
    test('Given a budget, When it is typed, Then the field writes it whole, and nothing is cut', async ({ page }) => {
      const field = await openFirstPage(page, language);
      await field.click();
      await page.keyboard.type('999999');
      await page.keyboard.press('Tab');

      await expect(field).toHaveValue(/^999\D999$/);
      expect(await cutOff(page)).toEqual([]);
      // The whole number is in sight: the field is at least as wide as what it holds.
      expect(await field.evaluate((input: HTMLInputElement) => input.scrollWidth - input.clientWidth)).toBe(0);
    });

    test('Given a budget, When it is typed with its cents, Then they do not join the euros', async ({ page }) => {
      const field = await openFirstPage(page, language);
      await field.click();
      await page.keyboard.type('1200,50');
      await page.keyboard.press('Tab');

      await expect(field).toHaveValue(/^1\D200$/);
    });

    test('Given a page still on its way, When its field is touched, Then only what is typed after counts', async ({
      page,
    }) => {
      // The scripts arrive after the touch, as on a slow phone.
      let arrive = (): void => undefined;
      const touched = new Promise<void>(resolve => {
        arrive = resolve;
      });
      await page.route('**/*.js', async route => {
        await touched;
        await route.continue();
      });
      await page.goto(pageAddress(language, '/'), { waitUntil: 'commit' });
      const field = page.getByLabel(budget.label);

      await field.click();
      arrive();
      await expect(field).toBeEditable();
      await page.keyboard.type('150');
      await page.keyboard.press('Tab');

      await expect(field).toHaveValue('150');
    });

    test('Given who hears the page, When a button changes the budget, Then the new one is said', async ({ page }) => {
      await openFirstPage(page, language);
      // One for the budget, and one for how many they are.
      const said = page.locator('[aria-live="polite"]');
      await expect(said).toHaveText(['', '']);

      await page.getByRole('button', { name: budget.more }).click();

      await expect(said).toHaveText([/210/, '']);
      await expect(said.first()).toHaveText(new RegExp(CURRENCY_SIGN));
    });

    // 320 is the smallest phone, or a page enlarged four times on a desk; 180 is a 360-point phone enlarged twice.
    for (const width of [320, 260, 180]) {
      test(`Given a window ${width} points wide, When the budget is large, Then nothing covers it`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 740 });
        const field = await openFirstPage(page, language);
        const pieces = [
          field,
          page.getByText(CURRENCY_SIGN, { exact: true }),
          page.getByRole('button', { name: budget.less }),
          page.getByRole('button', { name: budget.more }),
        ];
        await expect.poll(() => overlapping(pieces)).toEqual([]);

        await field.click();
        await page.keyboard.type('999999');
        expect(await overlapping(pieces)).toEqual([]);
        await page.keyboard.press('Tab');

        await expect(field).toHaveValue(/^999\D999$/);
        expect(await overlapping(pieces)).toEqual([]);
        expect(await cutOff(page)).toEqual([]);
      });
    }
  });
}
