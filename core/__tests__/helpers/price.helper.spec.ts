import { describe, expect, it } from 'vitest';
import { comparePrices, valueForMoney } from '../../src/helpers/price.helper.ts';
import type { PlaceEvidence } from '../../src/models/place-evidence.model.ts';
import type { ComparedPrice } from '../../src/models/price.model.ts';
import { HALF_LIFE_AGO, TODAY, place, placesSelling, price } from '../fixtures/evidence.fixture.ts';

function usualAmounts(places: readonly PlaceEvidence[], id: string): number[] {
  return (comparePrices(places).get(id) ?? []).map(({ usual }) => usual);
}

describe('comparePrices', () => {
  it.each([
    ['five', [12, 8, 10, 9, 30], 10],
    ['six', [30, 10, 13, 12, 11, 14], 12.5],
  ])('Given %s other places, When a price is compared, Then the usual one is in the middle', (_, amounts, expected) => {
    const places = [place('here', { prices: [price(9)] }), ...placesSelling(...amounts)];

    expect(comparePrices(places).get('here')).toEqual([{ ...price(9), usual: expected }]);
  });

  it('Given only four other places, When a price is compared, Then nobody can say what is usual', () => {
    expect(comparePrices(placesSelling(9, 10, 11, 12, 13)).size).toBe(0);
  });

  it('Given places that sell something else, When a price is compared, Then they do not count', () => {
    const soup = place('soup', { prices: [price(6, { item: 'soup' })] });

    expect(
      usualAmounts([place('here', { prices: [price(9)] }), ...placesSelling(10, 11, 12, 13), soup], 'here'),
    ).toEqual([]);
  });

  it('Given a price of two years ago, When it is compared with the ones of today, Then it does not count', () => {
    const old = place('old', { prices: [price(8, { date: '2024-12-25' })] });
    const places = [old, ...placesSelling(10, 11, 12, 13, 14, 15)];

    expect(usualAmounts(places, 'old')).toEqual([]);
    expect(usualAmounts(places, 'other-0')).toEqual([13]);
  });

  it('Given two prices of one thing in one place, When they are compared, Then the newer one is the price', () => {
    const [newer, older] = [price(9), price(5, { date: '2026-06-01' })];
    const others = placesSelling(10, 11, 12, 13, 14);

    expect(comparePrices([place('here', { prices: [newer, older] }), ...others]).get('here')).toEqual([
      { ...newer, usual: 12 },
    ]);
    expect(comparePrices([place('here', { prices: [older, newer] }), ...others]).get('here')).toEqual([
      { ...newer, usual: 12 },
    ]);
  });

  it('Given a dish in two sizes on one menu, When it is compared, Then the smallest amount is the price', () => {
    const [small, large] = [price(9), price(14)];
    const others = placesSelling(10, 11, 12, 13, 14);

    expect(comparePrices([place('here', { prices: [small, large] }), ...others]).get('here')).toEqual([
      { ...small, usual: 12 },
    ]);
    expect(comparePrices([place('here', { prices: [large, small] }), ...others]).get('here')).toEqual([
      { ...small, usual: 12 },
    ]);
  });

  it('Given a price whose day cannot be read, When the dish has another one, Then the other one is compared', () => {
    const [undated, dated] = [{ ...price(5), date: 'last summer' }, price(9)];
    const others = placesSelling(10, 11, 12, 13, 14);

    expect(comparePrices([place('here', { prices: [undated, dated] }), ...others]).get('here')).toEqual([
      { ...dated, usual: 12 },
    ]);
    expect(comparePrices([place('here', { prices: [dated, undated] }), ...others]).get('here')).toEqual([
      { ...dated, usual: 12 },
    ]);
  });

  it('Given a place that sells two things, When its prices are compared, Then both are there', () => {
    const both = (amount: number): PlaceEvidence['prices'] => [price(amount), price(amount / 2, { item: 'soup' })];
    const places = [8, 10, 11, 12, 13, 14].map(amount => place(String(amount), { prices: both(amount) }));

    expect(usualAmounts(places, '8')).toEqual([12, 6]);
  });
});

describe('valueForMoney', () => {
  const compared = (amount: number, usual: number, date = TODAY): ComparedPrice => ({
    ...price(amount, { date }),
    usual,
  });

  // One price moves the score by the square root of its ratio, because one is not enough to be sure: 2 ** (1 / 2) = 1.414.
  it.each([
    ['no price', [], 1],
    ['the usual price', [compared(12, 12)], 1],
    ['half the price', [compared(6, 12)], 1.414],
    ['double the price', [compared(24, 12)], 0.707],
    ['a price so low that it looks like a mistake', [compared(1, 12)], 1.414],
    ['a price so high that it looks like a mistake', [compared(120, 12)], 0.707],
    ['half the price of three things', [compared(6, 12), compared(5, 10), compared(1, 2)], 1.682],
    ['half the price of one thing and double of another', [compared(6, 12), compared(20, 10)], 1],
    ['half the price, four years and a half ago', [compared(6, 12, HALF_LIFE_AGO)], 1.26],
    ['something free that elsewhere is not', [compared(0, 12)], 1.414],
    ['something free, as everywhere', [compared(0, 0)], 1],
    ['a price for something that elsewhere is free', [compared(12, 0)], 0.707],
  ])('Given %s, When the value is worked out, Then the score is multiplied as expected', (_, prices, expected) => {
    expect(valueForMoney(prices, TODAY)).toBeCloseTo(expected, 3);
  });
});
