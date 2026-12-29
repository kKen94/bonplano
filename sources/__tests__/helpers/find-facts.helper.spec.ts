import type { WorldCity } from 'core';
import { describe, expect, it, vi } from 'vitest';
import { findFacts } from '../../src/helpers/find-facts.helper.ts';
import type { FoundFacts } from '../../src/models/found-facts.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { CENTER, evidence, facts as factsOf, restaurantsAt, TODAY } from '../fixtures/city.fixture.ts';
import { guide } from '../fixtures/guide.fixture.ts';
import { bedRow, bedsPage, bedsTable, TABLE_DATE } from '../fixtures/listing.fixture.ts';
import { areaRow, restaurantRow, surroundingsTable } from '../fixtures/surroundings.fixture.ts';

const FLORENCE: WorldCity = { id: 'n1', name: 'Firenze', names: { en: 'Florence' }, country: 'IT', people: 390_000 };
const NOW = new Date(`${TODAY}T12:00:00Z`);
const GUIDES = [
  guide({ site: 'for-both.example', forVisitors: ['food', 'visit'] }),
  guide({ site: 'sights.example', forVisitors: ['visit'] }),
  guide({ site: 'for-who-lives-there.example' }),
  guide({ site: 'elsewhere.example', country: 'FR', forVisitors: ['food', 'visit'] }),
];

/** The areas of Florence, with so many restaurants that are open from twelve to eleven. */
function around(restaurants: number): Buffer {
  return surroundingsTable(
    areaRow('2', ['', 'Italia', 'Italy', 'Europe/Rome', 'it']),
    areaRow('4', ['IT-52', 'Toscana', 'Tuscany']),
    ...Array.from({ length: restaurants }, () => restaurantRow('Mo-Su 12:00-23:00')),
  );
}

/** The network, with as many restaurants around the city as each question finds, and its beds in a table or not. */
function networkWith(areaOfBeds: string, ...restaurants: readonly number[]): Reader {
  const answers = restaurants.map(around);
  const beds = bedsTable(...Array.from({ length: 50 }, () => bedRow({ latitude: '45', longitude: '9' })));

  return {
    readPage: () => Promise.resolve(bedsPage([areaOfBeds, TABLE_DATE])),
    readData: vi.fn((url: string) => {
      switch (new URL(url).host) {
        case 'overpass.private.coffee':
          return Promise.resolve(answers.shift() ?? around(0));
        case 'nagerholidays.com':
          return Promise.resolve(
            Buffer.from(
              JSON.stringify([
                {
                  date: `${url.slice(-4)}-06-24`,
                  nationalHoliday: false,
                  subdivisionCodes: ['IT-52'],
                  holidayTypes: ['Public'],
                },
              ]),
            ),
          );
        case 'ec.europa.eu':
          return Promise.resolve(
            Buffer.from('{"value":{"0":100},"dimension":{"time":{"category":{"index":{"2026-01":0}}}}}'),
          );
        default:
          return Promise.resolve(beds);
      }
    }),
  };
}

const READY = [
  { facts: factsOf({ name: 'Bologna' }), evidence: evidence(restaurantsAt(20, 25, 30, 35, 40)) },
  { facts: factsOf({ name: 'Paris', country: 'FR' }), evidence: evidence(restaurantsAt(70, 70, 70, 70, 70)) },
];

function find(reader: Reader, changes: Partial<WorldCity> = {}, ready = READY): Promise<FoundFacts> {
  return findFacts(reader, { ...FLORENCE, ...changes }, { guides: GUIDES, ready }, NOW);
}

describe('findFacts', () => {
  it('Given a city that nobody has looked at, When its facts are looked for, Then all that the program needs is there', async () => {
    const { facts } = await find(networkWith('italy/toscana/florence', 20));

    expect(facts).toEqual({
      id: 'florence',
      onMap: 'n1',
      name: 'Firenze',
      alsoCalled: ['Florence'],
      country: 'IT',
      language: 'it',
      currency: 'EUR',
      timeZone: 'Europe/Rome',
      center: CENTER,
      reachKm: 7,
      times: expect.objectContaining({
        lunch: { earliest: 750, usual: 780, latest: 840 },
        dinner: { earliest: 1140, usual: 1200, latest: 1260 },
      }) as object,
      rideFare: null,
      holidays: {
        dates: ['06-24'],
        until: '2031-12-31',
        url: 'https://nagerholidays.com/api/v4/Holidays/IT/2027',
        date: TODAY,
      },
      restaurantPrices: expect.objectContaining({ byYear: { '2026': 100 }, date: TODAY }) as object,
      usualSpends: { restaurant: { amount: 30, of: 'the usual one in Bologna', date: TODAY } },
      bedsArea: 'italy/toscana/florence',
      agenda: null,
      visitorGuides: { food: ['for-both.example'], visit: ['for-both.example', 'sights.example'] },
    });
  });

  it('Given what was found, When it is told, Then somebody can look at it, and knows what is missing', async () => {
    const { text } = await find(networkWith('spain/vc/valencia', 20), { name: 'Ravenna', names: {} });

    expect(text).toBe(
      [
        '## Ravenna: data/ravenna/city.json',
        '',
        'Found in the open data, for somebody to look at:',
        '',
        '- people speak "it", and the time is the one of Europe/Rome',
        '- they have lunch at 13:00 and dinner at 20:00',
        '- its places are the ones within 7 km of the middle',
        '- its public holidays are known until 2031-12-31',
        '- its beds are in no table of Inside Airbnb: it has none',
        '- where no page says a price, it is the usual one in Bologna',
        '',
        'To write by hand, when somebody knows it:',
        '',
        '- `rideFare`: what a ride costs. Until then the plans say that they do not know it',
        '- `agenda`: where the city publishes its events, if it does. Until then it has none',
        '- `holidays`: the day of its patron saint, when shops close for it',
        '',
        '',
      ].join('\n'),
    );
  });

  it('Given the first city of a country, When it is told, Then one knows that no price can be guessed', async () => {
    const { facts, text } = await find(networkWith('italy/toscana/florence', 20), {}, []);

    expect(facts.usualSpends).toEqual({});
    expect(text).toContain('- where no page says a price, nobody can guess it: no other city of IT is ready');
  });

  it.each([
    ['a village', { people: 900 }, 3],
    ['a town whose people nobody counted', { people: 0 }, 3],
    ['a city eight times as large', { people: 3_120_000 }, 12],
    ['a city half as large', { people: 195_000 }, 6],
  ])('Given %s, When its facts are looked for, Then its places are near enough', async (_, changes, expected) => {
    const { facts } = await find(networkWith('italy/toscana/florence', 20), changes);

    expect(facts.reachKm).toBe(expected);
  });

  it('Given a town with few restaurants, When its facts are looked for, Then the ones further away count too', async () => {
    const reader = networkWith('italy/toscana/florence', 19, 60);

    await expect(find(reader)).resolves.toMatchObject({ facts: { times: { lunch: { usual: 780 } } } });
    expect(reader.readData).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ question: expect.stringContaining('around.city:60000') as string }),
    );
  });

  it('Given a place with no restaurants around, When its facts are looked for, Then it is an error, and not a guess', async () => {
    await expect(find(networkWith('italy/toscana/florence', 0, 19))).rejects.toThrow(
      'Too few restaurants within 60 km say when they are open.',
    );
  });

  it('Given a city where they do not use the euro, When its facts are looked for, Then nobody is asked anything', async () => {
    const reader = networkWith('czech-republic/prague/prague', 20);

    await expect(find(reader, { name: 'Praha', country: 'CZ' })).rejects.toThrow(
      'The app writes every price in euros, and Praha is in CZ, which is not in its list.',
    );
    expect(reader.readData).not.toHaveBeenCalled();
  });
});
