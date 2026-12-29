import { gunzipSync } from 'node:zlib';
import { BEDS_ATTRIBUTION } from '../constants/beds.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { Listing } from '../models/listing.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { newestBedsTable } from './beds-table.helper.ts';
import { readCsv } from './csv.helper.ts';
import { readListing } from './listings.helper.ts';

/**
 * Asks Inside Airbnb for the beds of a city.
 *
 * @param area the city, as "italy/emilia-romagna/bologna".
 * @returns the beds of its newest table, and the day it was made.
 */
export async function askBeds(
  { readData, readPage }: Reader,
  area: string,
): Promise<{ readonly listings: readonly Listing[]; readonly date: string }> {
  const page = await readPage(BEDS_ATTRIBUTION.url, { days: DAYS_KEPT.data });
  const table = newestBedsTable(page ?? '', area);

  if (table === null) {
    throw new Error(`${BEDS_ATTRIBUTION.url} has no table for ${area}.`);
  }

  // What is at an address with its date never changes.
  const rows = readCsv(gunzipSync(await readData(table.url, { days: DAYS_KEPT.longest })).toString('utf8'));

  return { listings: Array.from(rows, readListing).filter(listing => listing !== null), date: table.date };
}
