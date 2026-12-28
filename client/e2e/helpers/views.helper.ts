import { type Page, expect } from '@playwright/test';
import { pageAddress } from '../../src/helpers/language.helper';
import type { Language } from '../../src/models/language.model';
import { filled, textsOf } from './page.helper';

/** What somebody asks: Saturday evening in the invented city, for two, unless it says otherwise. */
const EVENING = 'city=sampletown&date=2027-01-16&for=evening&budget=200&people=2';
const TRIP = 'city=sampletown&date=2027-01-15&for=trip&nights=2&budget=500&people=2';

type View = (page: Page, language: Language) => Promise<void>;

function opened(path: string, isThere: (page: Page, texts: ReturnType<typeof textsOf>) => Promise<void>): View {
  return async (page, language) => {
    await page.goto(pageAddress(language, path));
    await isThere(page, textsOf(language));
  };
}

/** Waits for the last of the proposals, that come one by one. In so small a city, for some days there is only one. */
const allFound = async (page: Page, { plans }: ReturnType<typeof textsOf>): Promise<void> => {
  const howMany = [plans.found_one, plans.found_other].map(text => filled(text, { count: '\\d' })).join('|');

  await expect(page.getByText(new RegExp(`^(${howMany})$`))).toBeAttached();
};

/** Everything that somebody can look at, each with what it takes to get there. */
export const VIEWS: Readonly<Record<string, View>> = {
  'The first page': opened('/', async (page, { form }) => {
    await expect(page.getByRole('button', { name: `${form.date}: ` })).toBeEnabled();
  }),
  'The first page with everything open': opened('/', async (page, { form, home }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(home.title);
    await page.getByRole('button', { name: `${form.date}: ` }).click();
    await page.getByRole('button', { name: `${form.dinnerAt}: ` }).click();
    await page.getByRole('button', { name: form.tastes }).click();
    await expect(page.getByRole('group', { name: form.events })).toBeVisible();
  }),
  'The first page, for more days': opened(`/?${TRIP}`, async (page, { form }) => {
    await page.getByRole('button', { name: `${form.arrive}: ` }).click();
    await expect(page.getByRole('group', { name: form.arrive })).toBeVisible();
  }),
  'The first page, for a day': opened('/?for=day', async (page, { form }) => {
    await expect(page.getByRole('group', { name: form.parts })).toBeVisible();
  }),
  'The proposals for an evening': opened(`/plans?${EVENING}`, allFound),
  'The proposals for more days': opened(`/plans?${TRIP}`, allFound),
  'The proposals, with much money left': opened(`/plans?${EVENING.replace('200', '2000')}`, async (page, { offer }) => {
    await expect(page.getByRole('link', { name: offer.muchAction })).toBeVisible();
  }),
  'The proposals that are luxury': opened(`/plans?${EVENING}&level=luxury`, async (page, { offer }) => {
    await expect(page.getByRole('link', { name: offer.luxuryAction })).toBeVisible();
  }),
  // Eight euros more, a room in the home of somebody else, or no bed at all: every way out is there.
  'Too little money': opened(`/plans?${EVENING.replace('200', '90')}`, async (page, { plans }) => {
    await expect(page.getByRole('link', { name: plans.sleepInRoom })).toBeVisible();
    await expect(page.getByRole('link', { name: plans.sleepAtHome })).toBeVisible();
  }),
  'A day that is over': opened(`/plans?${EVENING.replace('01-16', '01-10')}`, async (page, { plans }) => {
    await expect(page.getByRole('heading', { name: plans.over })).toBeVisible();
  }),
  'A proposal, with a stop and its alternatives open': opened(`/plan?${EVENING}&n=1`, async (page, { stop }) => {
    await page.getByRole('button', { name: 'Trattoria Alfa' }).click();
    await page.getByRole('button', { name: stop.change }).click();
    await expect(page.getByRole('button', { name: 'Pizzeria Beta' })).toBeVisible();
  }),
  'A proposal, with its bed open': opened(`/plan?${EVENING}&n=1`, async (page, { bed, stay, stop }) => {
    await page.getByRole('button', { name: filled(stay.where, { area: 'Centre', kind: bed.home }) }).click();
    await expect(page.getByRole('list', { name: stop.bill })).toBeVisible();
  }),
  'A trip, on its second day': opened(`/plan?${TRIP}&n=1&day=2027-01-16`, async (page, { plan }) => {
    await expect(page.getByRole('group', { name: plan.days })).toBeVisible();
  }),
};
