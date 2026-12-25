import { describe, expect, it } from 'vitest';
import { freshness, yearsBetween } from '../../src/helpers/evidence.helper.ts';
import { HALF_LIFE_AGO, TODAY } from '../fixtures/evidence.fixture.ts';

describe('yearsBetween', () => {
  it.each([
    ['2022-12-25', '2026-12-25', 4],
    ['2026-12-25', '2022-12-25', -4],
    ['2026-12-25', '2026-12-25', 0],
  ])('Given %s and %s, When the years are counted, Then they are %d', (from, to, expected) => {
    expect(yearsBetween(from, to)).toBe(expected);
  });

  it('Given something that is not a day, When the years are counted, Then there is no number', () => {
    expect(yearsBetween('last summer', TODAY)).toBeNaN();
  });
});

describe('freshness', () => {
  it.each([
    ['published today', TODAY, 1],
    ['four years and a half old', HALF_LIFE_AGO, 0.5],
    ['nine years old', '2017-12-25', 0.25],
    ['dated next year by mistake', '2027-12-25', 1],
    ['without a date', null, 0.5],
    ['with a date that cannot be read', 'last summer', 0.5],
  ])('Given evidence %s (%s), When it is weighed, Then it counts %d', (_, date, expected) => {
    expect(freshness(date, TODAY)).toBeCloseTo(expected, 3);
  });
});
