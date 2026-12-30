import { type Page, expect } from '@playwright/test';
import type { CityFiles } from 'core';
import { EVERYTHING, ONE_EVENING, ONLY_PLACES, siteFiles } from '../../__tests__/fixtures/city.fixture';
import { pageAddress } from '../../src/helpers/language.helper';
import type { Language } from '../../src/models/language.model';
import { filled, textsOf } from './page.helper';

/** What somebody asks: Saturday evening in the invented city, for two, unless it says otherwise. */
const EVENING = 'city=sampletown&date=2027-01-16&for=evening&budget=200&people=2';
const TRIP = 'city=sampletown&date=2027-01-15&for=trip&nights=2&budget=500&people=2';
const TONIGHT = 'city=sampletown&date=2027-01-13&for=evening&budget=200&people=2&want=eat';
const REPORT = '/report?city=sampletown';

/** A small town: a table and a bed, and nothing that is open after dinner. */
const NOTHING_AFTER_DINNER: CityFiles = { ...ONE_EVENING, events: [] };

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

/** Opens the field of the city, and types the beginning of a name in it. */
async function lookForCity(page: Page, { city, form }: ReturnType<typeof textsOf>, typed: string): Promise<void> {
  await page.getByRole('button', { name: `${form.city}: ` }).click();
  await page.getByRole('textbox', { name: city.search }).fill(typed);
}

/** Says that they live there, and types the beginning of a name. */
async function lookForPlace(page: Page, { gem }: ReturnType<typeof textsOf>, typed: string): Promise<void> {
  await page.getByRole('button', { name: gem.localYes }).click();
  await page.getByRole('textbox', { name: gem.name }).fill(typed);
}

/** Every place of the city, as if two people had found it closed the day before. */
async function closedForOthers(page: Page): Promise<void> {
  const [path = '', file] = Object.entries(siteFiles(EVERYTHING)).find(([name]) => name.endsWith('places.json')) ?? [];
  const places = EVERYTHING.places.map(place => ({ ...place, foundClosed: { people: 2, last: '2027-01-12' } }));

  await page.route(`**${path}`, route => route.fulfill({ json: { ...(file as object), places } }));
}

/** The same city with only a part of what it has: as it comes, as if nobody published its beds, nor its events. */
async function onlyPlaces(page: Page, city: CityFiles = ONLY_PLACES): Promise<void> {
  const files = siteFiles(city);

  await page.route('**/cities/**', route => route.fulfill({ json: files[new URL(route.request().url()).pathname] }));
}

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
  'The first page, looking for a city': opened('/', async (page, texts) => {
    await lookForCity(page, texts, 'sam');
    await expect(page.getByRole('button', { name: 'Samara' })).toBeVisible();
  }),
  'The first page, with a city that is not ready': opened('/', async (page, texts) => {
    await lookForCity(page, texts, 'lisb');
    await page.getByRole('button', { name: /^Lisb/ }).click();
    await expect(page.getByRole('button', { name: texts.city.ask })).toBeVisible();
  }),
  'The first page, for a day': opened('/?for=day', async (page, { form }) => {
    await expect(page.getByRole('group', { name: form.parts })).toBeVisible();
  }),
  'The first page, in a city whose beds nobody publishes': async (page, language) => {
    await onlyPlaces(page);
    await page.goto(pageAddress(language, '/'));
    await expect(page.getByText(filled(textsOf(language).form.noBeds, { city: 'Sampletown' }))).toBeVisible();
  },
  'The proposals for an evening': opened(`/plans?${EVENING}`, allFound),
  'The proposals for more days': opened(`/plans?${TRIP}`, allFound),
  'The proposals, with much money left': opened(`/plans?${EVENING.replace('200', '2000')}`, async (page, { offer }) => {
    await expect(page.getByRole('link', { name: offer.muchAction })).toBeVisible();
  }),
  'The proposals that are luxury': opened(`/plans?${EVENING}&level=luxury`, async (page, { offer }) => {
    await expect(page.getByRole('link', { name: offer.luxuryAction })).toBeVisible();
  }),
  'The proposals, without the bed that nobody publishes': async (page, language) => {
    const texts = textsOf(language);
    await onlyPlaces(page);
    await page.goto(pageAddress(language, `/plans?${EVENING}`));
    await expect(page.getByRole('heading', { name: texts.plans.noBed })).toBeVisible();
    await allFound(page, texts);
  },
  'Only a bed, where nobody publishes any': async (page, language) => {
    const { plans } = textsOf(language);
    await onlyPlaces(page);
    await page.goto(pageAddress(language, `/plans?${EVENING}&want=sleep`));
    await expect(page.getByRole('link', { name: plans.noBedsAction })).toBeVisible();
  },
  'A proposal, without the bed that nobody publishes': async (page, language) => {
    const { plan } = textsOf(language);
    await onlyPlaces(page);
    await page.goto(pageAddress(language, `/plan?${EVENING}&n=1`));
    await expect(page.getByText(plan.bedNotIncluded)).toBeVisible();
  },
  'The proposals, where nothing is known after dinner': async (page, language) => {
    const { plans } = textsOf(language);
    await onlyPlaces(page, NOTHING_AFTER_DINNER);
    await page.goto(pageAddress(language, `/plans?${EVENING}`));
    await expect(page.getByRole('heading', { name: plans.noNightOut })).toBeVisible();
  },
  'A proposal that ends with dinner': async (page, language) => {
    const { plan } = textsOf(language);
    await onlyPlaces(page, NOTHING_AFTER_DINNER);
    await page.goto(pageAddress(language, `/plan?${EVENING}&n=1`));
    await expect(page.getByText(plan.restFree)).toBeVisible();
  },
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
  'A proposal, with a stop that others found closed': async (page, language) => {
    const { stop } = textsOf(language);
    await closedForOthers(page);
    await page.goto(pageAddress(language, `/plan?${EVENING}&n=1`));
    await page.getByRole('button', { name: 'Trattoria Alfa' }).click();
    await expect(page.getByRole('button', { name: stop.change })).toBeVisible();
  },
  'A proposal of tonight, with a stop that was closed': opened(`/plan?${TONIGHT}&n=1`, async (page, { stop }) => {
    await page.getByRole('button', { name: 'Trattoria Alfa' }).click();
    await page.getByRole('button', { name: stop.wasClosed }).click();
    await expect(page.getByRole('button', { name: stop.wasNotClosed })).toBeVisible();
  }),
  'A hidden gem, among the ones with its name': opened(REPORT, async (page, texts) => {
    await lookForPlace(page, texts, 'bar');
    await expect(page.getByText(filled(texts.search.more_other, { count: 2 }))).toBeVisible();
  }),
  'A hidden gem that the list does not have': opened(REPORT, async (page, texts) => {
    await lookForPlace(page, texts, 'Da Psi');
    await page.getByRole('button', { name: texts.gem.notThere }).click();
    await expect(page.getByRole('textbox', { name: texts.gem.street })).toBeVisible();
  }),
  'A hidden gem, just sent': opened(REPORT, async (page, texts) => {
    const { gem, purpose } = texts;
    await lookForPlace(page, texts, 'oste s');
    await page.getByRole('button', { name: 'Osteria del Sole' }).click();
    await page.getByRole('button', { name: purpose.bar }).click();
    await page.getByRole('button', { name: gem.send }).click();
    await expect(page.getByRole('heading', { name: gem.yours })).toBeVisible();
  }),
  'A trip, on its second day': opened(`/plan?${TRIP}&n=1&day=2027-01-16`, async (page, { plan }) => {
    await expect(page.getByRole('group', { name: plan.days })).toBeVisible();
  }),
};
