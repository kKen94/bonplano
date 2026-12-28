import { describe, expect, it } from 'vitest';
import { sortGems, withGems } from '../../src/helpers/gems.helper.ts';
import type { ReceivedReport } from '../../src/models/received-report.model.ts';
import { evidence, noted, onMap, recommended, TODAY } from '../fixtures/city.fixture.ts';
import { closure, gem, gems, missing } from '../fixtures/report.fixture.ts';

const YESTERDAY = '2026-12-26';

describe('sortGems', () => {
  it('Given some gems among other reports, When they are sorted, Then they all count', () => {
    const [one, other] = [gem('n1'), gem('n2')];

    expect(sortGems([one, closure('n1'), missing(), other], [])).toEqual({
      counted: [
        { day: TODAY, place: 'n1', purposes: ['restaurant'] },
        { day: TODAY, place: 'n2', purposes: ['restaurant'] },
      ],
      waiting: [],
    });
  });

  it('Given a day with too many gems, When they are sorted, Then the ones of that day wait, and the others count', () => {
    const { counted, waiting } = sortGems([...gems(20, 'n1', YESTERDAY), ...gems(21, 'n2')], []);

    expect(counted).toHaveLength(20);
    expect(counted.every(({ place }) => place === 'n1')).toBe(true);
    expect(waiting).toEqual([{ day: TODAY, count: 21 }]);
  });

  it('Given a day that somebody has looked at, When its gems are sorted, Then they count, however many they are', () => {
    expect(sortGems(gems(21, 'n1'), [TODAY])).toMatchObject({ counted: { length: 21 }, waiting: [] });
  });
});

describe('withGems', () => {
  /** What is known of a city once these reports have been added. */
  function add(places: Parameters<typeof evidence>[0], reports: readonly ReceivedReport[], tags = {}): unknown {
    const around = new Map([['n7', onMap('Bar Sette', tags)]]);

    return withGems(evidence(places), sortGems(reports, []).counted, around).places;
  }

  it('Given a place that a guide recommends, When people report it for the same, Then it has both', () => {
    const restaurant = recommended();

    expect(add([noted(1, { restaurant })], [gem('n1'), gem('n1', ['restaurant'], YESTERDAY)])).toEqual([
      noted(1, { restaurant: { ...restaurant, gemReports: [{ date: TODAY }, { date: YESTERDAY }] } }),
    ]);
  });

  it('Given a place that a guide recommends, When people go there for something else, Then it has one use more', () => {
    const restaurant = recommended();

    expect(add([noted(1, { restaurant })], [gem('n1', ['breakfast', 'bar'])])).toEqual([
      noted(1, {
        restaurant,
        breakfast: { voices: [], gemReports: [{ date: TODAY }] },
        bar: { voices: [], gemReports: [{ date: TODAY }] },
      }),
    ]);
  });

  it('Given a place that nobody has read about, When people report it, Then it is there with the name it has on the map', () => {
    expect(add([noted(1, {})], [gem('n7', ['bar']), gem('n7', ['bar'])])).toEqual([
      noted(1, {}),
      {
        id: 'n7',
        name: 'Bar Sette',
        evidence: { bar: { voices: [], gemReports: [{ date: TODAY }, { date: TODAY }] } },
      },
    ]);
  });

  it('Given a place that is not there any more, or that never was, When people report it, Then nothing changes', () => {
    expect(add([noted(1, {})], [gem('n404')])).toEqual([noted(1, {})]);
  });

  it.each([
    ['bar', { amenity: 'pub' }, ['beer']],
    ['bar', { amenity: 'bar' }, undefined],
    ['visit', { tourism: 'museum', historic: 'castle' }, ['museum']],
    ['visit', { tourism: 'viewpoint' }, ['view']],
    ['visit', { leisure: 'garden' }, ['park']],
    ['visit', { amenity: 'place_of_worship' }, ['church']],
    ['visit', { historic: 'tower' }, ['history']],
    ['visit', { tourism: 'artwork' }, undefined],
    ['restaurant', { amenity: 'pub' }, undefined],
  ] as const)(
    'Given a %s that the map says is %j, When people report it, Then its kind is %j',
    (kind, tags, expected) => {
      expect(add([], [gem('n7', [kind])], tags)).toEqual([
        {
          id: 'n7',
          name: 'Bar Sette',
          evidence: {
            [kind]: {
              voices: [],
              gemReports: [{ date: TODAY }],
              ...(expected === undefined ? {} : { categories: expected }),
            },
          },
        },
      ]);
    },
  );
});
