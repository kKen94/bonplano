import { BEDS_TABLE } from '../constants/beds.ts';
import type { BedsTable } from '../models/beds-table.model.ts';

/**
 * Finds the newest table of the beds of a city, among all the ones that Inside Airbnb lists.
 *
 * @param page the page that lists them.
 * @param area the city, as "italy/emilia-romagna/bologna".
 * @returns null when there is none.
 */
export function newestBedsTable(page: string, area: string): BedsTable | null {
  const [newest = null] = Array.from(page.matchAll(BEDS_TABLE), ([url, where, date = '']) => ({ url, where, date }))
    .filter(({ where }) => where === area)
    .map(({ date, url }) => ({ url, date }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return newest;
}
