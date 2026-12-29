import { lettersOf } from 'core';
import { BEDS_ATTRIBUTION, BEDS_TABLE } from '../constants/beds.ts';
import { LEAST_BEDS } from '../constants/facts.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { askBeds } from './beds.helper.ts';
import { kmBetween } from './distance.helper.ts';

/**
 * Finds which table of Inside Airbnb has the beds of a city: its own, or the one of the region around it.
 *
 * @param where the middle of the city, and how far its beds can be.
 * @param names what the city is called, and then the areas around it from the smallest.
 * @returns the area as the site calls it, "italy/tuscany/florence", or null when no table has enough beds there.
 */
export async function findBedsArea(
  reader: Reader,
  { center, reachKm }: Pick<CityFacts, 'center' | 'reachKm'>,
  names: readonly string[],
): Promise<string | null> {
  const page = (await reader.readPage(BEDS_ATTRIBUTION.url, { days: DAYS_KEPT.data })) ?? '';
  const areas = [...new Set(Array.from(page.matchAll(BEDS_TABLE), ([, area = '']) => area))];

  if (areas.length === 0) {
    throw new Error(`${BEDS_ATTRIBUTION.url} has no tables of beds.`);
  }

  for (const area of new Set(names.flatMap(name => areas.filter(one => isCalled(one, name))))) {
    const { listings } = await askBeds(reader, area);

    // There is a Valencia in Spain and one in Venezuela: what tells them apart is where the beds are.
    if (listings.filter(({ position }) => kmBetween(position, center) <= reachKm).length >= LEAST_BEDS) {
      return area;
    }
  }

  return null;
}

/** "Trentino – Alto Adige" is what the site calls "trentino". */
function isCalled(area: string, name: string): boolean {
  return `${lettersOf(name)} `.startsWith(`${lettersOf(area.replace(/^.*\//, ''))} `);
}
