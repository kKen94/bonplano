import { type APIRequestContext, expect, test } from '@playwright/test';
import { textsOf } from './helpers/page.helper';

interface Listed {
  readonly id: string;
  readonly name: string;
}

/** The cities of the site, as they are: none is written here. */
async function citiesOf(request: APIRequestContext): Promise<readonly Listed[]> {
  const { cities } = (await (await request.get('/cities/index.json')).json()) as { cities: Listed[] };
  expect(cities.length).toBeGreaterThan(0);

  return cities;
}

test('Given the cities of the site, When somebody asks each for an evening, a day and a trip, Then there are plans', async ({
  page,
  request,
}) => {
  for (const { id, name } of await citiesOf(request)) {
    const events = await request.get(`/cities/${id}/events.json`);
    const { attribution } = (await events.json()) as { attribution: { date: string } };
    // The day its files were made: a week later some of the events are over.
    await page.clock.setFixedTime(new Date(`${attribution.date}T09:00:00Z`));

    for (const asked of ['for=evening&budget=200', 'for=day&budget=150', 'for=trip&nights=2&budget=500']) {
      await page.goto(`/plans?city=${id}&${asked}`);

      await expect(page.getByText(/^[1-5] proposals?$/), `${name}, ${asked}`).toBeAttached({ timeout: 15_000 });
      await expect(page.getByText(new RegExp(`^${name}, `))).toBeVisible();
    }
  }
});

test('Given the cities of the site, When somebody who lives there looks for a place, Then the map of each has it', async ({
  page,
  request,
}) => {
  const { gem } = textsOf('en');

  for (const { id } of await citiesOf(request)) {
    const map = await request.get(`/cities/${id}/map.json`);
    const { places } = (await map.json()) as { places: Listed[] };
    const { name } = places.reduce((longest, place) => (place.name.length > longest.name.length ? place : longest));
    await page.goto(`/report?city=${id}`);
    await page.getByRole('button', { name: gem.localYes }).click();

    await page.getByRole('textbox', { name: gem.name }).fill(name);

    await expect(page.getByRole('group', { name: gem.name }).getByRole('button').first()).toContainText(name);
  }
});
