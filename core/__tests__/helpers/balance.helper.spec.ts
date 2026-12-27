import { describe, expect, it } from 'vitest';
import { imbalance } from '../../src/helpers/balance.helper.ts';
import type { DinnerKind } from '../../src/models/evening-place.model.ts';

function split(stay: number | null, dinner: number | null, nightOut: number | null, kind: DinnerKind | null): number {
  return imbalance({ stay, dinner, nightOut }, kind);
}

describe('imbalance', () => {
  it.each([
    ['split as usual', split(9000, 7000, 4000, 'restaurant')],
    ['whose stay is just at the limit: 45 in a hundred and 10 more', split(5500, 3000, 1500, 'restaurant')],
    ['that has no stay, and gives its share to the others', split(null, 7000, 4000, 'restaurant')],
    ['that is only a drink', split(null, null, 2000, null)],
    ['that costs nothing', split(null, null, 0, null)],
  ])('Given an evening %s, When its parts are compared, Then nothing is out of balance', (_, found) => {
    expect(found).toBe(0);
  });

  it.each([
    // 150 of 180 is 83.3 in a hundred, and with a pizza a stay can take 60.
    ['a dear room and then a pizza', split(15000, 2000, 1000, 'pizza'), 23.33],
    // 100 of 110 is 90.9, and without a stay a dinner can take 63.6 and 10 more.
    ['a dear dinner and no stay', split(null, 10000, 1000, 'restaurant'), 17.27],
    // 60 of 100 against 20 in a hundred for a pizza, or 10 for street food, and 10 more.
    ['a dear pizza', split(3000, 6000, 1000, 'pizza'), 30],
    ['dear street food', split(3000, 6000, 1000, 'street-food'), 40],
    // Without a dinner the shares are those of a restaurant: 20 of 65 for the night out, and 10 more.
    ['a dear night out and no dinner', split(5000, null, 5000, null), 9.23],
  ])(
    'Given %s, When its parts are compared, Then what goes beyond the usual share is counted',
    (_, found, expected) => {
      expect(found).toBeCloseTo(expected, 2);
    },
  );
});
