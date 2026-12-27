import { describe, expect, it } from 'vitest';
import { enoughOf, lossForUnspent, purseOf, usualCents } from '../../src/helpers/purse.helper.ts';

describe('usualCents', () => {
  it.each([
    ['an odd number of prices', [3000, 1000, 2000], 2000],
    ['an even number of prices', [4000, 1000, 3000, 2000], 3000],
    ['prices that are free too', [0, 0, 0, 1000, 2000], 2000],
    ['only what is free', [0, 0], 0],
    ['nothing', [], 0],
  ])(
    'Given %s, When the usual one is looked for, Then half of those that are paid cost less',
    (_, prices, expected) => {
      expect(usualCents(prices.map(cents => ({ cents })))).toBe(expected);
    },
  );
});

describe('purseOf', () => {
  it.each([
    ['less than it is worth spending', 25000, 25000],
    ['more than that', 90000, 30000],
    ['without a limit', Number.POSITIVE_INFINITY, 30000],
  ])('Given a budget that is %s, When the purse is worked out, Then a cent is worth the same', (_, budget, purse) => {
    // One point for a hundredth of the 200 euros that the plan usually costs there: half a point for a euro.
    expect(purseOf(budget, 20000, 1.5, 1)).toEqual({ purse, centWorth: 0.005 });
  });

  it('Given a place where everything is free, When the purse is worked out, Then there is nothing to spend', () => {
    expect(purseOf(20000, 0, 1.5, 1)).toEqual({ purse: 0, centWorth: 100 });
  });
});

describe('lossForUnspent', () => {
  const MONEY = { purse: 20000, centWorth: 0.005 };

  it.each([
    [20000, 0],
    [18000, 0],
    [17000, 5],
    [0, 90],
  ])('Given a purse of 200 euros, When a plan costs %i cents, Then it loses %i points', (cents, points) => {
    expect(enoughOf(MONEY)).toBe(18000);
    expect(lossForUnspent(MONEY, cents)).toBeCloseTo(points, 10);
  });
});
