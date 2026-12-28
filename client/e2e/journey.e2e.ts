import { type Page, expect } from '@playwright/test';
import { PRODUCT_NAME } from '../src/constants/product';
import { allLanguages, pageAddress } from '../src/helpers/language.helper';
import { filled, textsOf } from './helpers/page.helper';
import { test } from './helpers/test.helper';

/** What goes wrong in a page without anybody seeing it, and what it asks of others. */
function watch(page: Page, baseURL: string | undefined): { problems: string[]; elsewhere: string[] } {
  const seen = { problems: [] as string[], elsewhere: [] as string[] };
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') {
      seen.problems.push(message.text());
    }
  });
  page.on('pageerror', error => seen.problems.push(error.message));
  page.on('request', request => {
    if (!request.url().startsWith(String(baseURL)) && !request.url().startsWith('data:')) {
      seen.elsewhere.push(request.url());
    }
  });

  return seen;
}

/** The question in the address of a page. */
function questionIn(page: Page): Record<string, string> {
  return Object.fromEntries(new URL(page.url()).searchParams);
}

for (const language of allLanguages()) {
  const { budget, form, home, loading, plan, plans, stop } = textsOf(language);
  const cards = (page: Page): ReturnType<Page['locator']> => page.locator('a[href*="/plan?"]:visible');

  test.describe(`From a question to a plan, in "${language}"`, () => {
    test('Given a question, When it leads to a plan and somebody changes a stop, Then the plan can be found again', async ({
      baseURL,
      context,
      page,
    }) => {
      const { elsewhere, problems } = watch(page, baseURL);
      await page.goto(pageAddress(language, '/'));
      await expect(page).toHaveTitle(PRODUCT_NAME);
      await page.getByRole('button', { name: form.peopleMore }).click();
      await page.getByRole('button', { name: form.peopleLess }).click();
      await page.getByRole('button', { name: budget.more }).click();
      // The files of the city are there: the question is about it.
      await expect(page.getByText('Sampletown')).toBeVisible();
      await page.evaluate(() => {
        document.documentElement.dataset['loaded'] = 'once';
      });

      await page.getByRole('link', { name: form.find }).click();

      const title = page.getByRole('heading', { level: 1 });
      await expect(title).toHaveText(/210/);
      await expect(title).toBeFocused();
      await expect(page).toHaveTitle(/210.* · /);
      await expect(cards(page)).toHaveCount(5);
      const asked = questionIn(page);
      expect(asked).toMatchObject({ budget: '210', city: 'sampletown', date: '2027-01-16', people: '2' });

      await cards(page).first().click();

      await expect(title).toBeFocused();
      await page.getByRole('button', { name: 'Trattoria Alfa' }).click();
      await page.getByRole('button', { name: stop.change }).click();
      await page.getByRole('button', { name: 'Pizzeria Beta' }).click();
      const other = page.getByRole('button', { name: 'Pizzeria Beta' });
      await expect(other).toBeFocused();
      await expect(other).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('button', { name: 'Trattoria Alfa' })).toHaveCount(0);
      const made = { ...asked, n: '1', changes: '2027-01-16.trattoria.pizzeria' };
      expect(questionIn(page)).toEqual(made);
      // The browser never loaded a page again: it is one app, and each page finds what the one before had.
      await expect(page.locator('html')).toHaveAttribute('data-loaded', 'once');

      await page.reload();
      await expect(other).toBeVisible();
      expect(questionIn(page)).toEqual(made);

      await page.goBack();
      await expect(cards(page)).toHaveCount(5);
      expect(questionIn(page)).toEqual(asked);

      await page.goBack();
      await expect(title).toHaveText(home.title);
      await expect(page.getByLabel(budget.label)).toHaveValue('210');

      expect(elsewhere).toEqual([]);
      // A page can also open a connection without asking for anything yet.
      await expect(page.locator('link[rel="preconnect"], link[rel="dns-prefetch"]')).toHaveCount(0);
      expect(await context.cookies()).toEqual([]);
      expect(problems).toEqual([]);
    });

    test('Given a plan, When somebody goes back with its own buttons, Then the question is as they left it', async ({
      page,
    }) => {
      const asked = 'budget=300&city=sampletown&date=2027-01-16&dinner=pizza&for=evening&people=2';
      await page.goto(pageAddress(language, `/plan?${asked}&n=1`));

      await page.getByRole('link', { name: plan.all }).click();
      await expect(page).toHaveURL(url => url.pathname === pageAddress(language, '/plans'));
      await page.getByRole('link', { name: plans.change, exact: true }).click();

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(home.title);
      await expect(page.getByLabel(budget.label)).toHaveValue('300');
      expect(questionIn(page)).toMatchObject({ budget: '300', date: '2027-01-16', dinner: 'pizza' });
    });

    test('Given who has only a keyboard, When they pick a day, Then they are never nowhere', async ({ page }) => {
      await page.goto(pageAddress(language, '/'));
      const when = page.getByRole('button', { name: `${form.date}: ` });
      await expect(when).toBeEnabled();

      await when.focus();
      await page.keyboard.press('Enter');
      await expect(when).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');

      await expect(when).toHaveAttribute('aria-expanded', 'false');
      await expect(when).toBeFocused();
      // The first thing that can be picked is the next month, and then today.
      expect(questionIn(page)['date']).toBe('2027-01-13');
    });

    test('Given a connection that is not there, When it comes back, Then somebody only has to try again', async ({
      context,
      page,
    }) => {
      let isDown = true;
      await context.route('**/cities/**', route => (isDown ? route.abort() : route.fallback()));
      await page.goto(pageAddress(language, '/plans?city=sampletown&budget=200'));
      await expect(page.getByText(loading.failed)).toBeVisible();

      isDown = false;
      await page.getByRole('button', { name: loading.retry }).click();

      await expect(cards(page)).toHaveCount(5);
    });

    test('Given the recommended proposal, When all of them are there, Then a screen reader hears how many', async ({
      page,
    }) => {
      await page.goto(pageAddress(language, '/plans?city=sampletown&budget=200'));

      await expect(page.locator('[aria-live="polite"]')).toHaveText(filled(plans.found_other, { count: 5 }));
      await expect(cards(page).first()).toContainText(plans.recommended);
    });
  });
}

test('Given a plan in Italian, When somebody picks English, Then it is the same plan', async ({ page }) => {
  await page.goto('/it/plan?budget=200&city=sampletown&date=2027-01-16&for=evening&people=2&n=1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cucina del posto + concerto');

  await page.getByRole('link', { name: 'English' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Local cooking + concert');
  await expect(page).toHaveURL(url => url.pathname === '/plan' && url.searchParams.get('n') === '1');
});
