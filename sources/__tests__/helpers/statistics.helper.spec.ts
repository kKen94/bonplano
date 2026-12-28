import { describe, expect, it } from 'vitest';
import { median, toHalves } from '../../src/helpers/statistics.helper.ts';

describe('median', () => {
  it.each([
    [[7], 7],
    [[30, 10, 20], 20],
    [[100, 9, 10, 20], 15],
  ])('Given %j, When the middle is looked for, Then it is %d', (amounts, expected) => {
    expect(median(amounts)).toBe(expected);
  });
});

describe('toHalves', () => {
  it.each([
    [12.24, 12],
    [12.25, 12.5],
    [12.7, 12.5],
    [12.75, 13],
  ])('Given %d, When it is rounded, Then it is %d', (amount, expected) => {
    expect(toHalves(amount)).toBe(expected);
  });
});
