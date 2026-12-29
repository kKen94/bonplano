import { describe, expect, it } from 'vitest';
import { placeCosts, totalCents } from '../../src/helpers/place-cost.helper.ts';
import { charge, dinner, rate, stay } from '../fixtures/evening.fixture.ts';

const COVER = charge({ name: 'cover-charge', rates: [rate({ fixed: 2.5 })], estimated: true });

describe('placeCosts', () => {
  it('Given a dinner for three, When its bill is made, Then everybody pays, and the cover charge has its line', () => {
    expect(placeCosts(dinner('trattoria', { price: 24.9, charges: [COVER] }), 3)).toEqual([
      { name: 'price', placeId: 'trattoria', amount: 74.7, estimated: false },
      { name: 'cover-charge', placeId: 'trattoria', amount: 7.5, estimated: true },
    ]);
  });

  it('Given a stay for two, When its bill is made, Then its price is already the one for both', () => {
    expect(placeCosts(stay('rooms', { price: 90, priceEstimated: true, charges: [charge()] }), 2)).toEqual([
      { name: 'price', placeId: 'rooms', amount: 90, estimated: true },
      { name: 'tourist-tax', placeId: 'rooms', amount: 6, estimated: false },
    ]);
  });

  it.each([
    [2, 12],
    [3, 18],
    [4, 18],
  ])('Given a tax on the first three nights, When they stay for %i, Then it is %i', (nights, tax) => {
    const costs = placeCosts(stay('rooms', { price: 90, charges: [charge({ mostNights: 3 })] }), 2, nights);

    expect(costs.map(({ amount }) => amount)).toEqual([90 * nights, tax]);
  });

  it('Given a city whose taxes nobody knows, When the bill of a stay is made, Then it has only the price', () => {
    expect(placeCosts(stay('rooms', { price: 90, charges: null }), 2)).toEqual([
      { name: 'price', placeId: 'rooms', amount: 90, estimated: false },
    ]);
  });

  it('Given a charge that asks nothing here, When the bill is made, Then it has no line', () => {
    const onlyCheapRooms = charge({ rates: [rate({ upTo: 20, fixed: 1 })] });

    expect(placeCosts(stay('rooms', { charges: [onlyCheapRooms] }), 2)).toHaveLength(1);
  });
});

describe('totalCents', () => {
  it('Given the lines of a bill, When they are added up, Then the total is in cents', () => {
    expect(totalCents(placeCosts(dinner('trattoria', { price: 24.9, charges: [COVER] }), 3))).toBe(8220);
    expect(totalCents([])).toBe(0);
  });
});
