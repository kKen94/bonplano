import { describe, expect, it } from 'vitest';
import { chargeCents } from '../../src/helpers/charge.helper.ts';
import { charge, rate } from '../fixtures/evening.fixture.ts';

const BY_PRICE = charge({
  rates: [rate({ upTo: 30.99, fixed: 4 }), rate({ upTo: 70.99, fixed: 5.8 }), rate({ fixed: 7 })],
});
const PART_OF_THE_PRICE = charge({ rates: [rate({ share: 0.105, atMost: 7 })] });
const ON_THE_BILL = charge({ per: 'bill', rates: [rate({ fixed: 3.5, share: 0.1475 })] });
const ONLY_CHEAP_ROOMS = charge({ rates: [rate({ upTo: 33.33, fixed: 2 })] });

describe('chargeCents', () => {
  it.each([
    ['a tax by price, at the top of its first band', BY_PRICE, 6198, 2, 800],
    ['a tax by price, one cent each above it', BY_PRICE, 6200, 2, 1160],
    ['a tax by price, above every band', BY_PRICE, 14200, 2, 1400],
    ['a part of the price', PART_OF_THE_PRICE, 9000, 2, 945],
    ['a part of the price that is not a whole cent', PART_OF_THE_PRICE, 9110, 2, 957],
    ['a part of the price that has a limit', PART_OF_THE_PRICE, 20000, 2, 1400],
    ['a sum and a part of the whole bill', ON_THE_BILL, 20000, 3, 3300],
    ['a band that a third of the bill just fits', ONLY_CHEAP_ROOMS, 10000, 3, 600],
    ['a band that a third of the bill misses by a cent', ONLY_CHEAP_ROOMS, 10001, 3, 0],
  ])('Given %s, When a bill is charged, Then it adds what the city asks', (_, rule, bill, people, expected) => {
    expect(chargeCents(rule, bill, people)).toBe(expected);
  });
});
