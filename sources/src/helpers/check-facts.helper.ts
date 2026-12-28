import type { CityFacts } from '../models/city-facts.model.ts';

/**
 * Looks for what a city is going to miss before the last day that is listed: that is a year from now, and there is time
 * to add it.
 *
 * @param last the last day, as "2027-12-28".
 * @returns one line for each thing, empty when there is none.
 */
export function checkFacts({ holidays: { until } }: CityFacts, last: string): readonly string[] {
  // Without them, a trattoria that closes at Easter would be open for whoever goes there.
  return last > until ? [`the public holidays after ${until} are missing`] : [];
}
