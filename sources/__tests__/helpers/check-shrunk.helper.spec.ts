import { describe, expect, it } from 'vitest';
import { checkShrunk } from '../../src/helpers/check-shrunk.helper.ts';
import type { CityList } from '../../src/models/city-list.model.ts';

function things(count: number): CityList {
  return Array.from({ length: count }, (_, index) => ({ id: index.toString() }));
}

describe('checkShrunk', () => {
  it.each([
    [100, 120, []],
    [100, 50, []],
    [100, 49, ['events: 49 instead of 100']],
    [100, 0, ['events: 0 instead of 100']],
    [0, 0, []],
    [0, 5, []],
  ])('Given a list of %d, When it is made again with %d, Then what is wrong is %j', (then, now, expected) => {
    expect(checkShrunk({ events: things(then) }, { events: things(now) })).toEqual(expected);
  });

  it('Given a city that is made for the first time, When its lists are checked, Then nothing is lost', () => {
    expect(checkShrunk({}, { events: things(3), exhibitions: things(0) })).toEqual([]);
  });

  it('Given two lists, When only one of them empties, Then the other does not make up for it', () => {
    const before = { events: things(200), exhibitions: things(40) };

    expect(checkShrunk(before, { events: things(300), exhibitions: things(3) })).toEqual([
      'exhibitions: 3 instead of 40',
    ]);
  });
});
