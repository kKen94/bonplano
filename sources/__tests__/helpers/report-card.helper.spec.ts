import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { toBaseFile } from '../../src/helpers/base-file.helper.ts';
import { fillReportCard, showMarks } from '../../src/helpers/report-card.helper.ts';
import type { ListedBasePlace } from '../../src/models/listed-base-place.model.ts';
import type { CityMark, ReportCard } from '../../src/models/report-card.model.ts';
import { CENTER, facts, north } from '../fixtures/city.fixture.ts';
import { listedPlace } from '../fixtures/world-place.fixture.ts';

const CITY = { id: 'n1', name: 'A city', country: 'IT', group: 'anywhere', position: CENTER };
const CARD: ReportCard = {
  about: 'A city.',
  withinKm: [1, 5, 20],
  evening: { budget: 200, people: 2, start: 1200 },
  times: facts().times,
  usualPrices: { restaurant: 35, pizza: 17, 'street-food': 13, bar: 12 },
  usualBed: 90,
  cities: [CITY],
};

/** So many places of a kind, all of them so far from the centre. */
function many(kinds: string, count: number, km: number, changes: Partial<ListedBasePlace> = {}): ListedBasePlace[] {
  return Array.from({ length: count }, (_, index) => {
    return listedPlace(`${kinds} ${index}`, { id: `${kinds}-${index}`, kinds, ...north(km + index / 100), ...changes });
  });
}

describe('fillReportCard', () => {
  let base = '';

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'card-'));
  });

  afterEach(async () => {
    await rm(base, { recursive: true });
  });

  async function fill(places: readonly ListedBasePlace[], today = '2026-12-30'): Promise<readonly CityMark[]> {
    await writeFile(join(base, '1.json'), toBaseFile(places));
    await writeFile(join(base, 'index.json'), JSON.stringify({ files: { '1': places.length } }));

    return fillReportCard(base, CARD, today);
  }

  it('Given a city with all that it takes right in the centre, When it is judged, Then nobody looks any farther', async () => {
    const places = [
      ...many('restaurant', 6, 0, { hours: 'Mo-Su 19:00-23:00' }),
      ...many('bar', 6, 0, { isConfirmed: true }),
      ...many('hotel', 6, 0),
      ...many('cafe', 2, 0),
      ...many('museum;theatre', 1, 0),
      ...many('restaurant', 7, 3),
    ];

    await expect(fill(places)).resolves.toEqual([
      {
        name: 'A city',
        country: 'IT',
        group: 'anywhere',
        km: 1,
        eat: 6,
        drink: 6,
        alsoOut: 3,
        sleep: 6,
        confirmed: 6,
        withHours: 6,
        evenings: 5,
        nightsOut: 5,
      },
    ]);
  });

  it('Given a city whose bars are not in the centre, When it is judged, Then one looks farther, as far as they are', async () => {
    const marks = await fill([
      ...many('restaurant', 6, 0),
      ...many('hotel', 6, 0),
      ...many('bar', 2, 0),
      ...many('pub', 6, 1.5),
    ]);

    expect(marks.map(({ drink, evenings, km, nightsOut }) => [km, drink, evenings, nightsOut])).toEqual([
      [1, 2, 5, 2],
      [5, 8, 5, 5],
    ]);
  });

  it('Given a city without bars, When it is judged, Then its evenings are there, and nobody hides how they end', async () => {
    const marks = await fill([...many('restaurant', 6, 0), ...many('hotel', 6, 0)]);

    expect(marks.map(({ evenings, km, nightsOut }) => [km, evenings, nightsOut])).toEqual([
      [1, 5, 0],
      [5, 5, 0],
      [20, 5, 0],
    ]);
  });

  it('Given a village with nothing, When it is judged, Then it says so, as far as one looks', async () => {
    const marks = await fill([]);

    expect(marks.map(({ evenings, km }) => [km, evenings])).toEqual([
      [1, 0],
      [5, 0],
      [20, 0],
    ]);
  });

  it.each([
    { today: '2026-12-30', what: 'a Wednesday' },
    { today: '2027-01-01', what: 'a Friday' },
    { today: '2027-01-02', what: 'a Saturday' },
    { today: '2027-01-03', what: 'a Sunday' },
  ])('Given $what, When a city is judged, Then the evening is the one of a Saturday', async ({ today }) => {
    const open = { hours: 'Sa 18:00-24:00' };
    const marks = await fill(
      [...many('restaurant', 6, 0, open), ...many('bar', 6, 0, open), ...many('hotel', 6, 0)],
      today,
    );

    expect(marks[0]).toMatchObject({ evenings: 5, nightsOut: 5 });
  });
});

describe('showMarks', () => {
  it('Given the marks of a city, When they are shown, Then each is in its column', () => {
    const mark = { name: 'Laak', country: 'PH', group: 'anywhere', km: 3, eat: 10, drink: 1, alsoOut: 2, sleep: 4 };

    expect(showMarks([{ ...mark, confirmed: 5, withHours: 6, evenings: 3, nightsOut: 0 }])).toBe(
      '| City | Within | Eat | Drink | Cafés, clubs, cinemas | Sleep | In both sources | With hours | Evenings | Of which with something after dinner |\n' +
        '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n' +
        '| Laak (PH) | 3 km | 10 | 1 | 2 | 4 | 5 | 6 | 3 | 0 |\n',
    );
  });
});
