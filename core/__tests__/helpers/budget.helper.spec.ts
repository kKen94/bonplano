import { describe, expect, it } from 'vitest';
import { MAX_BUDGET, MIN_BUDGET, clampBudget, cleanBudget, readBudget, stepBudget } from '../../src/index.ts';

describe('the limits', () => {
  it('Given the smallest and the largest budget, When they are read, Then they are the ones the app promises', () => {
    // Criterion P1. The other tests use the constants, so they would follow a mistake.
    expect([MIN_BUDGET, MAX_BUDGET]).toEqual([10, 999_999]);
  });
});

describe('clampBudget', () => {
  it.each([
    [0, MIN_BUDGET],
    [-50, MIN_BUDGET],
    [MIN_BUDGET, MIN_BUDGET],
    [199.6, 200],
    [MAX_BUDGET, MAX_BUDGET],
    [1_000_000, MAX_BUDGET],
  ])('Given %d, When it is brought inside the limits, Then it is %d', (amount, expected) => {
    expect(clampBudget(amount)).toBe(expected);
  });
});

describe('cleanBudget', () => {
  it.each([
    ['€ 1.200,50', '1.200,50'],
    ['1 200', '1200'],
    ['about 60', '60'],
    ['€', ''],
  ])('Given "%s", When it is cleaned, Then "%s" is left', (text, expected) => {
    expect(cleanBudget(text)).toBe(expected);
  });
});

describe('readBudget', () => {
  it.each([
    ['200', 200],
    ['1.200', 1200],
    ['1,200', 1200],
    ['1.200 €', 1200],
    ['€ 1.200,50', 1200],
    ['1,200.50', 1200],
    ['12,5', 12],
    ['1', 1],
    ['0200', 200],
  ])('Given "%s" typed or pasted, When it is read, Then it is %d', (text, expected) => {
    expect(readBudget(text)).toBe(expected);
  });

  it.each(['', '€', 'tanto', ',50'])('Given "%s", When it is read, Then there is no amount', text => {
    expect(readBudget(text)).toBeNull();
  });
});

describe('stepBudget', () => {
  it.each([
    [200, 210],
    [490, 500],
    [500, 550],
    [1950, 2000],
    [2000, 2250],
    [MAX_BUDGET, MAX_BUDGET],
  ])('Given a budget of %d, When + is tapped, Then it is %d', (budget, expected) => {
    expect(stepBudget(budget, 'more')).toBe(expected);
  });

  it.each([
    [2250, 2000],
    [2000, 1950],
    [500, 490],
    [200, 190],
    [MIN_BUDGET, MIN_BUDGET],
  ])('Given a budget of %d, When − is tapped, Then it is %d', (budget, expected) => {
    expect(stepBudget(budget, 'less')).toBe(expected);
  });
});
