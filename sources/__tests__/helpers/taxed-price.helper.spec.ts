import type { Charge } from 'core';
import { describe, expect, it } from 'vitest';
import { checkTax, withoutTax } from '../../src/helpers/taxed-price.helper.ts';
import { listing, tax } from '../fixtures/listing.fixture.ts';

/** What a night costs without the tourist tax, when its site says that it is `price` and that so much is taxes. */
function priceOf(price: number, taxes: number, charges: readonly Charge[] | null, nights = 2): number {
  return withoutTax(listing('flat', { price, taxes, nights }), charges).price;
}

describe('withoutTax', () => {
  it('Given a price with the tourist tax in it, When it is read, Then it is without: the app adds it for each of them', () => {
    expect(priceOf(107, 7, [tax({ fixed: 7 })])).toBe(100);
    expect(priceOf(110.5, 10.5, [tax({ share: 0.105, atMost: 7 })])).toBe(103.5);
  });

  it('Given a price with other taxes too, When it is read, Then those stay: they are part of the price', () => {
    // Ten of VAT, and seven for the city.
    expect(priceOf(117, 17, [tax({ fixed: 7 })])).toBe(110);
  });

  it('Given a site that asks less than the city, When its price is read, Then only what it asks goes away', () => {
    expect(priceOf(105, 5, [tax({ fixed: 7 })])).toBe(100);
  });

  it('Given a stay longer than the tax, When its price is read, Then what goes away is spread on its nights', () => {
    expect(priceOf(105, 5, [tax({ fixed: 7 }, { mostNights: 5 })], 7)).toBe(100);
    expect(priceOf(107, 7, [tax({ fixed: 7 }, { mostNights: 5 })], 7)).toBe(102);
  });

  it.each([
    ['a price without taxes', 100, 0, [tax({ fixed: 7 })]],
    ['a city that asks nothing', 110, 10, []],
    ['a city whose tax nobody knows', 107, 7, null],
  ])('Given %s, When it is read, Then it stays as it is', (_, price, taxes, charges) => {
    expect(priceOf(price, taxes, charges)).toBe(price);
  });
});

describe('checkTax', () => {
  const beds = [listing('one', { price: 80 }), listing('two', { price: 100 }), listing('three', { price: 300 })];

  it('Given a tax that has changed, When what was written by hand is checked, Then somebody has to look at it', () => {
    expect(checkTax([tax({ fixed: 9.5 })], tax({ fixed: 4.8 }), beds)).toEqual([
      'the tourist tax is 9.50 a night in city.json, and 4.80 in the prices of the beds',
    ]);
  });

  it('Given the same tax written in two ways, When it is checked, Then there is nothing to look at', () => {
    // For a bed of 100, which is the usual one, both ask seven.
    expect(checkTax([tax({ share: 0.105, atMost: 7 })], tax({ fixed: 7 }), beds)).toEqual([]);
    expect(checkTax([tax({ fixed: 6.6 })], tax({ fixed: 7 }), beds)).toEqual([]);
  });

  it.each([
    ['nobody has written it', undefined, tax({ fixed: 7 })],
    ['the beds do not say it', [tax({ fixed: 7 })], null],
  ])('Given a tax, When %s, Then there is nothing to compare', (_, written, found) => {
    expect(checkTax(written, found, beds)).toEqual([]);
  });
});
