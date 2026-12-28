import { describe, expect, it } from 'vitest';
import { checkEvidence } from '../../src/helpers/check-evidence.helper.ts';
import type { NotedPlace } from '../../src/models/evidence.model.ts';
import { CENTER, evidence, noted, pageOf, recommended, spend, TODAY } from '../fixtures/city.fixture.ts';

const MEAL = { restaurant: recommended({ spend: spend(30) }) };

describe('checkEvidence', () => {
  it('Given evidence without slips, When it is checked, Then there is nothing to correct', () => {
    const places = [
      noted(1, MEAL),
      noted(2, { visit: recommended({ spend: { amount: 0, date: TODAY } }) }),
      noted(3, MEAL, { id: 'not-on-the-map', where: { address: 'Via Roma 1', position: CENTER } }),
      noted(4, MEAL, { hours: { text: 'Mo-Su 12:00-15:00', url: 'https://a-place.example', date: TODAY } }),
    ];
    const pages = { [pageOf('a-guide')]: { author: 'Somebody', date: TODAY }, [pageOf('undated')]: {} };

    expect(checkEvidence(evidence(places, { pages, leftOut: [{ name: 'A chain', why: 'a chain' }] }))).toEqual([]);
  });

  it.each<[string, NotedPlace, string]>([
    [
      'a voice of a page that is not listed',
      noted(1, { restaurant: { voices: [{ url: pageOf('forgotten'), opinion: 'for' }] } }),
      'https://forgotten.example/page is not among the pages',
    ],
    [
      'an opinion that is not one',
      noted(1, { restaurant: { voices: [{ url: pageOf('a-guide'), opinion: 'good' as 'for' }] } }),
      '"good" is not an opinion',
    ],
    [
      'a kind that nobody knows',
      noted(1, { trattoria: recommended() } as NotedPlace['evidence']),
      '"trattoria" is not a kind of place',
    ],
    [
      'a price without a day',
      noted(1, { restaurant: recommended({ spend: spend(30, 'last summer') }) }),
      '"last summer" is not a day',
    ],
    [
      'a lunch without a day',
      noted(1, { restaurant: recommended({ spendAtLunch: spend(15, '') }) }),
      '"" is not a day',
    ],
    [
      'a dish without a day',
      noted(1, { restaurant: recommended({ prices: [{ item: 'tagliatelle', ...spend(12, '2026') }] }) }),
      '"2026" is not a day',
    ],
    [
      'a dish for nothing',
      noted(1, { restaurant: recommended({ prices: [{ item: 'tagliatelle', ...spend(0) }] }) }),
      'tagliatelle has no price',
    ],
    [
      'an amount that no page says',
      noted(1, { restaurant: recommended({ spend: { amount: 30, date: TODAY } }) }),
      'what one spends there comes from no page',
    ],
    [
      'an amount that is not a number',
      noted(1, { restaurant: recommended({ spend: spend(NaN) }) }),
      'what one spends there comes from no page',
    ],
    [
      'hours without a day',
      noted(1, MEAL, { hours: { text: '24/7', url: '', date: 'today' } }),
      '"today" is not a day',
    ],
    ['an id of ours and no position', noted(1, MEAL, { id: 'somewhere' }), 'nobody can tell where "somewhere" is'],
    [
      'an id of the map and a position of ours',
      noted(1, MEAL, { where: { address: 'Via Roma 1', position: CENTER } }),
      'nobody can tell where "n1" is',
    ],
  ])('Given a place with %s, When it is checked, Then somebody has to correct it', (_, place, problem) => {
    expect(checkEvidence(evidence([place]))).toEqual([`Place 1: ${problem}`]);
  });

  it('Given the same place twice, When the evidence is checked, Then somebody has to choose', () => {
    expect(checkEvidence(evidence([noted(1, MEAL), noted(1, MEAL)]))).toEqual(['n1: it is there twice']);
  });

  it('Given a place that is also left out, When the evidence is checked, Then somebody has to choose', () => {
    const leftOut = [{ name: 'Place 1', why: 'it closed' }];

    expect(checkEvidence(evidence([noted(1, MEAL)], { leftOut }))).toEqual(['Place 1: it is both listed and left out']);
  });

  it('Given a page with a day that does not exist, When the evidence is checked, Then somebody has to correct it', () => {
    const pages = { [pageOf('a-guide')]: { date: '2026-02-30' } };

    expect(checkEvidence(evidence([noted(1, MEAL)], { pages }))).toEqual([
      'https://a-guide.example/page: "2026-02-30" is not a day',
    ]);
  });
});
