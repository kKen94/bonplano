import { type Charge, chargeCents } from 'core';
import { TOURIST_TAX } from '../constants/beds.ts';
import type { Listing } from '../models/listing.model.ts';
import { median } from './statistics.helper.ts';

/**
 * Takes the tourist tax out of the price of a bed whose site has added it, for one person: the app adds it for each of
 * who sleeps there. What else is in it stays, because the VAT is part of the price.
 *
 * @param charges what the city asks, or null when nobody knows.
 */
export function withoutTax(listing: Listing, charges: readonly Charge[] | null): Listing {
  const { nights, price, taxes } = listing;

  return { ...listing, price: price - Math.min(taxes, askedOn(price - taxes, charges ?? [], nights)) };
}

/**
 * Compares the tourist tax that somebody wrote by hand with the one that the beds ask: it changes from one year to the
 * next.
 *
 * @returns a line for whoever looks at the run, or none when they agree or there is nothing to compare.
 */
export function checkTax(
  written: readonly Charge[] | undefined,
  found: Charge | null,
  listings: readonly Listing[],
): readonly string[] {
  if (written === undefined || found === null) {
    return [];
  }

  const usual = median(listings.map(({ price }) => price));
  const [inFile, inPrices] = [askedOn(usual, written, 1), askedOn(usual, [found], 1)];

  return Math.abs(inFile - inPrices) <= inPrices * TOURIST_TAX.changed
    ? []
    : [
        `the tourist tax is ${inFile.toFixed(2)} a night in city.json, and ${inPrices.toFixed(2)} in the prices of the beds`,
      ];
}

/** What is asked to one person for a night that costs so much, when they stay for some nights. */
function askedOn(price: number, charges: readonly Charge[], nights: number): number {
  const cents = charges.reduce((sum, charge) => {
    return (
      sum + (chargeCents(charge, Math.round(price * 100), 1) * Math.min(nights, charge.mostNights ?? nights)) / nights
    );
  }, 0);

  return cents / 100;
}
