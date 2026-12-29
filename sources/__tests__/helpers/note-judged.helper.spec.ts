import { describe, expect, it } from 'vitest';
import { noteJudged } from '../../src/helpers/note-judged.helper.ts';
import type { NotedSpend } from '../../src/models/evidence.model.ts';
import type { JudgedMention } from '../../src/models/judged.model.ts';
import { TODAY, onMap, pageOf } from '../fixtures/city.fixture.ts';
import { judged, mention } from '../fixtures/judgement.fixture.ts';

describe('noteJudged', () => {
  it('Given what some guides say of a place, When it is noted, Then its voices are together, with their pages', () => {
    const another = mention({ url: pageOf('another-guide'), date: null, author: 'Anna Rossi' });

    expect(noteJudged([judged(), judged({ mention: another, opinion: 'against' })], [], new Map())).toEqual({
      pages: { [pageOf('a-guide')]: { date: TODAY }, [pageOf('another-guide')]: { author: 'Anna Rossi' } },
      places: [
        {
          id: 'n1',
          name: 'Da Vito',
          evidence: {
            restaurant: {
              voices: [
                { url: pageOf('a-guide'), opinion: 'for' },
                { url: pageOf('another-guide'), opinion: 'against' },
              ],
            },
          },
        },
      ],
      leftOut: [],
    });
  });

  it('Given a place that is good for two things, When it is noted, Then each has its voices', () => {
    const pizza = judged({ mention: mention({ url: pageOf('b') }), use: 'pizza' });

    expect(noteJudged([judged(), pizza], [], new Map()).places[0]?.evidence).toEqual({
      restaurant: { voices: [{ url: pageOf('a-guide'), opinion: 'for' }] },
      pizza: { voices: [{ url: pageOf('b'), opinion: 'for' }] },
    });
  });

  it('Given pages that say what one spends, When it is noted, Then the last one counts, for what the page speaks of', () => {
    const spend = (amount: number): NotedSpend => ({ amount, url: pageOf('a-guide'), date: TODAY });
    const page = (date: string | null, changes: Partial<JudgedMention>): JudgedMention => {
      return judged({ mention: mention({ date }), ...changes });
    };
    const pages = [
      page('2025-01-01', { spend: spend(25) }),
      page('2026-01-01', { spend: spend(30) }),
      page('2024-01-01', { spend: spend(20) }),
      // Nobody knows how old it is.
      page(null, { spend: spend(15) }),
      page('2026-06-01', {}),
      page('2023-01-01', { use: 'pizza', spend: spend(12) }),
    ];

    expect(noteJudged(pages, [], new Map()).places[0]?.evidence).toMatchObject({
      restaurant: { spend: spend(30) },
      pizza: { spend: spend(12) },
    });
  });

  it('Given guides for visitors that name it, When it is noted, Then each is a neutral voice on all it is good for', () => {
    const old = mention({ url: `${pageOf('for-visitors')}/old`, date: '2020-01-01' });
    const recent = mention({ url: `${pageOf('for-visitors')}/new`, date: '2026-01-01' });
    const pizza = judged({ mention: mention({ url: pageOf('b') }), use: 'pizza' });
    const neutral = { url: `${pageOf('for-visitors')}/new`, opinion: 'neutral' };

    const { pages, places } = noteJudged([judged(), pizza], [old, recent], new Map());

    expect(places[0]?.evidence).toEqual({
      restaurant: { voices: [{ url: pageOf('a-guide'), opinion: 'for' }, neutral] },
      pizza: { voices: [{ url: pageOf('b'), opinion: 'for' }, neutral] },
    });
    expect(pages[`${pageOf('for-visitors')}/new`]).toEqual({ date: '2026-01-01' });
    expect(pages).not.toHaveProperty([`${pageOf('for-visitors')}/old`]);
  });

  it('Given a place that only the guides for visitors name, When it is noted, Then neither it nor its page is', () => {
    expect(noteJudged([], [mention()], new Map())).toEqual({ pages: {}, places: [], leftOut: [] });
  });

  it.each([
    ['drinks', { amenity: 'pub' }, { bar: { categories: ['beer'] } }],
    ['seeing', { tourism: 'museum' }, { visit: { categories: ['museum'] } }],
    ['unknown', { amenity: 'fast_food' }, { 'street-food': {} }],
    ['unknown', { shop: 'pastry' }, { breakfast: {} }],
    ['unknown', { historic: 'castle' }, { visit: { categories: ['history'] } }],
  ] as const)('Given a place for %s that the map calls %o, When it is noted, Then it is %o', (use, tags, expected) => {
    const map = new Map([['n1', onMap('Da Vito', tags)]]);

    expect(noteJudged([judged({ use })], [], map).places[0]?.evidence).toMatchObject(expected);
  });

  it.each(['sweets', 'shop', 'unknown'] as const)(
    'Given a place for what no plan has (%s), When it is noted, Then neither it nor its page is there',
    use => {
      expect(noteJudged([judged({ use })], [], new Map([['n1', onMap('Da Vito', { shop: 'wine' })]]))).toEqual({
        pages: {},
        places: [],
        leftOut: [],
      });
    },
  );
});
