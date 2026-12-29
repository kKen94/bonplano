import { describe, expect, it } from 'vitest';
import { partByFame } from '../../src/helpers/fame.helper.ts';
import { onMap, pageOf } from '../fixtures/city.fixture.ts';
import { guide } from '../fixtures/guide.fixture.ts';
import { mention } from '../fixtures/judgement.fixture.ts';

describe('partByFame', () => {
  const map = new Map([
    ['trattoria', onMap('Da Vito', { amenity: 'restaurant' })],
    ['bakery', onMap('Il forno', { shop: 'bakery' })],
    ['museum', onMap('The museum', { tourism: 'museum' })],
  ]);
  const all = [...map.keys()].map(place => mention({}, { place }));

  it.each([
    [[], []],
    [['food'], ['trattoria', 'bakery']],
    [['visit'], ['museum']],
    [
      ['food', 'visit'],
      ['trattoria', 'bakery', 'museum'],
    ],
  ] as const)('Given a guide for visitors on %o, When it is parted, Then only fame is %o', (forVisitors, expected) => {
    const { known, toAsk } = partByFame(all, [guide({ forVisitors })], map);

    expect(known.map(({ place }) => place)).toEqual(expected);
    expect(toAsk).toEqual(all.filter(one => !known.includes(one)));
  });

  it('Given a page of a guide that is not in the list, When it is parted, Then somebody has to be asked', () => {
    const one = mention({ url: pageOf('another-guide') }, { place: 'trattoria' });

    expect(partByFame([one], [guide({ forVisitors: ['food'] })], map)).toEqual({ known: [], toAsk: [one] });
  });
});
