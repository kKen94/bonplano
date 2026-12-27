import { describe, expect, it } from 'vitest';
import { fromCents, toCents } from '../../src/helpers/money.helper.ts';

describe('toCents', () => {
  // In floating point 19.99 times 100 is 1998.9999999999998, and 0.1 + 0.2 is more than 0.3.
  it.each([
    [90, 9000],
    [19.99, 1999],
    [0.1 + 0.2, 30],
    [0, 0],
  ])('Given %d, When it becomes cents, Then they are %d and whole', (amount, cents) => {
    expect(toCents(amount)).toBe(cents);
  });
});

describe('fromCents', () => {
  it('Given cents, When they become an amount again, Then nothing is lost', () => {
    expect(fromCents(1999)).toBe(19.99);
  });
});
