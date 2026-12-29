import type { Charge } from 'core';
import { BEDS_ATTRIBUTION, TOURIST_TAX } from '../constants/beds.ts';
import type { Listing } from '../models/listing.model.ts';
import type { TaxedBed } from '../models/taxed-bed.model.ts';
import { isNear, mostAgreed, mostCommon } from './agreed.helper.ts';

/**
 * Finds the tourist tax of a city in what its beds ask: some sites add it to the price, and the one on which most of them
 * agree is the one. A sum for the whole home looks the same as one for each person, because the prices are asked for one:
 * it is taken for the second, that costs more.
 *
 * @param listings all the beds of the city, each with the price of some nights.
 * @param date the day their table was made.
 * @returns null when nobody knows: too few beds add something, or they do not agree.
 */
export function findTouristTax(listings: readonly Listing[], date: string): Charge | null {
  const { leastAgreed, leastBeds, leastShare, near, shortStay, timesTheNext } = TOURIST_TAX;
  const short = listings.filter(({ nights }) => nights <= shortStay);
  const beds = short.filter(({ taxes }) => taxes > 0).map(toTaxedBed);

  if (beds.length < Math.max(leastBeds, short.length * leastShare)) {
    return null;
  }

  const sum = mostAgreed(
    beds.map(({ taxes }) => taxes),
    near,
  );
  const share = mostAgreed(
    beds.map(bed => bed.share),
    near,
  );
  const isSum = sum.said >= share.said;
  const { next, said } = isSum ? sum : share;

  return said < beds.length * leastAgreed || said < next * timesTheNext
    ? null
    : {
        name: 'tourist-tax',
        ...(isSum
          ? forEachPerson(sum.value, beds, listings)
          : { per: 'bill', rates: [{ upTo: null, fixed: 0, share: share.value, atMost: null }], mostNights: null }),
        estimated: true,
        url: BEDS_ATTRIBUTION.url,
        date,
      };
}

function toTaxedBed({ price, taxes }: Listing): TaxedBed {
  return { price: price - taxes, taxes, share: taxes / (price - taxes) };
}

/** The rule behind a sum: it is what everybody pays, or only the most of a part of the price. */
function forEachPerson(
  sum: number,
  beds: readonly TaxedBed[],
  listings: readonly Listing[],
): Pick<Charge, 'per' | 'rates' | 'mostNights'> {
  const share = shareUnder(sum, beds);

  return share === null
    ? {
        per: 'person',
        rates: [{ upTo: null, fixed: sum, share: 0, atMost: null }],
        mostNights: nightsPaid(sum, listings),
      }
    : { per: 'person', rates: [{ upTo: null, fixed: 0, share, atMost: sum }], mostNights: null };
}

/** The part of the price that is asked under a sum, or null when the beds that cost little ask it all the same. */
function shareUnder(sum: number, beds: readonly TaxedBed[]): number | null {
  const { leastUnder, near, nearUnder, timesTheNext } = TOURIST_TAX;
  const under = sum * (1 - near);
  const { said, value } = mostAgreed(
    beds.filter(({ taxes }) => taxes < under).map(({ share }) => share),
    nearUnder,
  );
  const cheap = beds.filter(({ price }) => price * value < under);
  const byShare = cheap.filter(({ share }) => isNear(share, value, 2 * nearUnder)).length;
  const whole = cheap.filter(({ taxes }) => isNear(taxes, sum, 2 * nearUnder)).length;

  return said >= leastUnder && byShare >= whole * timesTheNext ? value : null;
}

/** For how many nights a sum is asked at most: null when too few of the longer stays tell it, and then it is for all. */
function nightsPaid(sum: number, listings: readonly Listing[]): number | null {
  const paid = listings
    .filter(({ nights, taxes }) => nights > TOURIST_TAX.shortStay && taxes > 0)
    .map(({ nights, taxes }) => ({ nights, exact: (nights * taxes) / sum }))
    .filter(({ exact, nights }) => {
      return Math.round(exact) < nights && Math.abs(exact - Math.round(exact)) <= TOURIST_TAX.wholeNights;
    })
    .map(({ exact }) => Math.round(exact));
  const nights = mostCommon(paid);

  return paid.filter(count => count === nights).length >= TOURIST_TAX.leastLong ? nights : null;
}
