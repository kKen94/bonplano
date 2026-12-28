import { describe, expect, it } from 'vitest';
import { findUses } from '../../src/helpers/uses.helper.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';
import {
  evidence,
  facts,
  noted,
  onMap,
  pageOf,
  recommended,
  restaurantsAt,
  spend,
  TODAY,
} from '../fixtures/city.fixture.ts';

const NO_MAP: ReadonlyMap<string, MapPlace> = new Map();

describe('findUses', () => {
  it('Given a trattoria, When its uses are looked for, Then it has a meal with its price, its quality and why', () => {
    const uses = findUses(
      evidence([noted(1, { restaurant: recommended({ cuisine: 'regional', spend: spend(30) }) })]),
      NO_MAP,
      facts(),
      TODAY,
    );
    const price = { amount: 30, estimated: false, of: null, url: 'https://a-menu.example', date: TODAY };

    expect([...uses]).toEqual([
      [
        'n1',
        [
          {
            type: 'meal',
            kind: 'restaurant',
            cuisine: 'regional',
            lunch: price,
            dinner: price,
            quality: 50,
            reasons: {
              certainty: 'low',
              recommendedBy: [
                {
                  publisher: 'a-guide.example',
                  author: null,
                  url: pageOf('a-guide'),
                  date: TODAY,
                  opinion: 'for',
                  praises: ['tagliatelle'],
                },
              ],
              criticisedBy: [],
              gemReports: [],
              prices: [],
              knownToVisitorsFrom: [],
            },
          },
        ],
      ],
    ]);
  });

  it.each([
    ['breakfast', {}, { type: 'breakfast' }],
    ['bar', {}, { type: 'bar', categories: ['aperitivo'] }],
    ['bar', { categories: ['beer'] }, { type: 'bar', categories: ['beer'] }],
    ['visit', {}, { type: 'visit', categories: [], minutes: 60 }],
    ['visit', { categories: ['park'], minutes: 90 }, { type: 'visit', categories: ['park'], minutes: 90 }],
    ['street-food', {}, { type: 'meal', kind: 'street-food', cuisine: 'street-food' }],
  ] as const)(
    'Given a place for %s with %j, When its uses are looked for, Then it is %j',
    (kind, details, expected) => {
      const place = noted(1, { [kind]: recommended({ spend: spend(5), ...details }) });

      expect(findUses(evidence([place]), NO_MAP, facts(), TODAY).get('n1')).toMatchObject([expected]);
    },
  );

  it.each([
    ['restaurant', undefined, 'restaurant'],
    ['restaurant', 'greek', 'greek'],
    ['restaurant', 'local', 'regional'],
    ['restaurant', ' pasta ; italian', 'pasta'],
    ['pizza', 'pasta;pizza', 'pizza'],
  ] as const)('Given a %s that the map says is "%s", When it is listed, Then it is %s', (kind, tag, expected) => {
    const place = noted(1, { [kind]: recommended({ spend: spend(20) }) });
    const map = new Map([['n1', onMap('Place 1', tag === undefined ? {} : { cuisine: tag })]]);

    expect(findUses(evidence([place]), map, facts(), TODAY).get('n1')).toMatchObject([{ cuisine: expected }]);
  });

  it('Given a lunch with a price of its own, When the uses are looked for, Then dinner has the other one', () => {
    const place = noted(1, { restaurant: recommended({ spend: spend(40), spendAtLunch: spend(15) }) });
    const uses = findUses(evidence([place]), NO_MAP, facts(), TODAY);

    expect(uses.get('n1')).toMatchObject([{ lunch: { amount: 15 }, dinner: { amount: 40 } }]);
  });

  it('Given somebody who writes of its lunch alone, When the uses are looked for, Then nobody knows its dinner', () => {
    const places = [
      noted(1, { restaurant: recommended({ spendAtLunch: spend(15) }) }),
      ...restaurantsAt(30, 30, 30, 30, 30),
    ];

    expect(findUses(evidence(places), NO_MAP, facts(), TODAY).get('n1')).toMatchObject([
      { lunch: { amount: 15, estimated: false }, dinner: null },
    ]);
  });

  it('Given a pizzeria that is also a trattoria, When the uses are looked for, Then it has both, each on its own', () => {
    const both = noted(1, {
      pizza: recommended({ spend: spend(15) }),
      restaurant: {
        voices: [{ url: pageOf('another-guide'), opinion: 'against' }, ...recommended().voices],
        spend: spend(30),
      },
    });
    const better = noted(2, { restaurant: recommended({ spend: spend(30) }) });
    const uses = findUses(evidence([both, better]), NO_MAP, facts(), TODAY);

    expect(uses.get('n1')).toMatchObject([
      { kind: 'restaurant', quality: 25 },
      { kind: 'pizza', quality: 50 },
    ]);
    expect(uses.get('n2')).toMatchObject([{ kind: 'restaurant', quality: 75 }]);
  });

  it.each([
    ['nobody recommends', noted(1, { restaurant: { voices: [], spend: spend(30) } })],
    ['has a price that nobody can guess', noted(1, { restaurant: recommended() })],
    ['takes ten minutes to see', noted(1, { visit: recommended({ spend: spend(0), minutes: 10 }) })],
  ])('Given a place that %s, When the uses are looked for, Then it has none', (_, place) => {
    expect(findUses(evidence([place]), NO_MAP, facts(), TODAY).size).toBe(0);
  });

  it('Given something to see that takes half an hour, When the uses are looked for, Then it is worth a stop', () => {
    const place = noted(1, { visit: recommended({ spend: spend(0), minutes: 30 }) });

    expect(findUses(evidence([place]), NO_MAP, facts(), TODAY).size).toBe(1);
  });
});
