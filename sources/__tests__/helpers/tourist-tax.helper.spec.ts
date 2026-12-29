import type { Charge } from 'core';
import { describe, expect, it } from 'vitest';
import { findTouristTax } from '../../src/helpers/tourist-tax.helper.ts';
import type { Listing } from '../../src/models/listing.model.ts';
import { listings, TABLE_DATE } from '../fixtures/listing.fixture.ts';

/** Beds that cost from 40 to 237 a night, each with the taxes that its site adds. */
function beds(count: number, name: string, taxOn: (price: number) => number, nights = 2): Listing[] {
  return listings(count, name, index => {
    const price = 40 + ((index * 37) % 198);

    return { price: price + taxOn(price), taxes: taxOn(price), nights };
  });
}

/** Beds whose site adds nothing: they say nothing of the tax. */
const SILENT = beds(100, 'silent', () => 0);

function taxOf(all: readonly Listing[]): Charge | null {
  return findTouristTax(all, TABLE_DATE);
}

describe('findTouristTax', () => {
  it('Given beds that add the same sum, When the tax is looked for, Then it is that one for each person', () => {
    expect(taxOf([...SILENT, ...beds(60, 'taxed', () => 7)])).toEqual({
      name: 'tourist-tax',
      per: 'person',
      rates: [{ upTo: null, fixed: 7, share: 0, atMost: null }],
      mostNights: null,
      estimated: true,
      url: 'https://insideairbnb.com/get-the-data/',
      date: TABLE_DATE,
    });
  });

  it('Given beds that add the same part of the price, When it is looked for, Then it is that part of the bill', () => {
    expect(taxOf([...SILENT, ...beds(60, 'taxed', price => price * 0.125)])).toMatchObject({
      per: 'bill',
      rates: [{ upTo: null, fixed: 0, share: 0.125, atMost: null }],
      mostNights: null,
    });
  });

  it('Given a part of the price with a limit, When it is looked for, Then it has both', () => {
    expect(taxOf([...SILENT, ...beds(60, 'taxed', price => Math.min(5.39, price * 0.055))])).toMatchObject({
      per: 'person',
      rates: [{ upTo: null, fixed: 0, share: 0.055, atMost: 5.39 }],
      mostNights: null,
    });
  });

  it('Given a sum that a few cheap beds do not ask whole, When it is looked for, Then it has no part of the price', () => {
    // Six of them ask 2% of the price: the others, as cheap, ask it all.
    const few = beds(6, 'few', price => price * 0.02);

    expect(taxOf([...beds(60, 'taxed', () => 7), ...few])).toMatchObject({ rates: [{ fixed: 7, atMost: null }] });
  });

  it('Given longer stays that pay fewer nights, When the tax is looked for, Then it is for that many nights', () => {
    const taxed = beds(60, 'taxed', () => 7);
    // Seven for each of the first five nights of ten.
    const long = beds(3, 'long', () => 3.5, 10);

    expect(taxOf([...taxed, ...long])?.mostNights).toBe(5);
    expect(taxOf([...taxed, ...long.slice(1)])?.mostNights).toBeNull();
  });

  it('Given longer stays that pay every night, or a sum of their own, When it is looked for, Then nobody knows', () => {
    const all = beds(5, 'all', () => 7, 10);
    // Six and a half for fourteen nights of twenty would be thirteen nights of seven.
    const others = beds(5, 'others', () => 6.6 * 0.7, 20);

    expect(taxOf([...beds(60, 'taxed', () => 7), ...all, ...others])?.mostNights).toBeNull();
  });

  it.each([
    ['fewer than fifty beds add it', [...SILENT, ...beds(49, 'taxed', () => 7)]],
    ['fewer than one bed in a hundred adds it', [...beds(6000, 'silent', () => 0), ...beds(60, 'taxed', () => 7)]],
    ['fewer than one in three agree', [...beds(19, 'some', () => 7), ...beds(41, 'others', price => price * price)]],
    ['almost as many ask something else', [...beds(40, 'some', () => 7), ...beds(21, 'others', () => 3)]],
    ['there is no bed', []],
  ])('Given a city where %s, When its tax is looked for, Then nobody knows it', (_, all) => {
    expect(taxOf(all)).toBeNull();
  });
});
