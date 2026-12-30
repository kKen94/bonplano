import { describe, expect, it } from 'vitest';
import { createFollower, indexIn, sortedOnce } from '../../src/helpers/sorted.helper.ts';

describe('sortedOnce', () => {
  it('Given numbers in no order, some of them twice, When they are sorted, Then each is there once', () => {
    expect([...sortedOnce([30, 4, 100, 4, 30, 5])]).toEqual([4, 5, 30, 100]);
    expect([...sortedOnce([])]).toEqual([]);
  });
});

describe('indexIn', () => {
  const sorted = Float64Array.from([4, 5, 30, 100]);

  it.each([
    { number: 4, index: 0 },
    { number: 5, index: 1 },
    { number: 30, index: 2 },
    { number: 100, index: 3 },
    { number: 3, index: -1 },
    { number: 6, index: -1 },
    { number: 101, index: -1 },
  ])('Given $number, When it is looked for, Then its index is $index', ({ index, number }) => {
    expect(indexIn(sorted, number)).toBe(index);
  });

  it('Given numbers left from another time after the ones that count, When looked for, Then they are not found', () => {
    expect(indexIn(sorted, 30, 2)).toBe(-1);
    expect(indexIn(sorted, 5, 2)).toBe(1);
    expect(indexIn(sorted, 4, 0)).toBe(-1);
  });
});

describe('createFollower', () => {
  it('Given numbers in order, When each is followed, Then it says which are among the others', () => {
    const isThere = createFollower(Float64Array.from([4, 5, 30]));

    expect([1, 4, 4, 6, 30, 31, 40].map(isThere)).toEqual([false, true, true, false, true, false, false]);
  });
});
