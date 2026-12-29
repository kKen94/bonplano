import { BEDS_ATTRIBUTION } from '../constants/beds.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { MadeStays } from '../models/made-stays.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { askBeds } from './beds.helper.ts';
import { listStays } from './stays.helper.ts';
import { checkTax, withoutTax } from './taxed-price.helper.ts';
import { findTouristTax } from './tourist-tax.helper.ts';

/** Lists the beds of a city, and finds its tourist tax in what they ask when nobody has written it. */
export async function makeStays(reader: Reader, facts: CityFacts): Promise<MadeStays> {
  const { bedsArea, stayCharges } = facts;

  if (bedsArea === null) {
    return { attribution: null, charges: stayCharges ?? null, stays: [], problems: [] };
  }

  const { date, listings } = await askBeds(reader, bedsArea);
  const found = findTouristTax(listings, date);
  const charges = stayCharges ?? (found === null ? null : [found]);

  return {
    attribution: { ...BEDS_ATTRIBUTION, date },
    charges,
    stays: listStays(
      listings.map(listing => withoutTax(listing, charges)),
      facts,
      date,
    ),
    problems: checkTax(stayCharges, found, listings),
  };
}
