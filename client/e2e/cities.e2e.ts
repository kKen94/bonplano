import { expect, test } from '@playwright/test';

interface Listed {
  readonly id: string;
  readonly name: string;
}

/** The files of the site, as they are: no city is written here. */
test('Given the cities of the site, When somebody asks each for an evening, a day and a trip, Then there are plans', async ({
  page,
  request,
}) => {
  const cities = (await (await request.get('/cities/index.json')).json()) as Listed[];
  expect(cities.length).toBeGreaterThan(0);

  for (const { id, name } of cities) {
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
