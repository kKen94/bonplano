import type { ListedPlace } from 'core';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { MadeEvents } from '../models/made-events.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { readAgenda } from './agenda.helper.ts';
import { listEvents } from './events.helper.ts';

/**
 * Lists what happens in a city, when somebody publishes it.
 *
 * @param places the places of the city: an exhibition is open when the museum around it is.
 * @param days the first day to list, which is today, and the last.
 */
export async function makeEvents(
  reader: Reader,
  facts: CityFacts,
  places: readonly ListedPlace[],
  days: { readonly first: string; readonly last: string },
): Promise<MadeEvents> {
  if (facts.agenda === null) {
    return { attribution: null, events: [], exhibitions: [], problems: [] };
  }

  const { found, problems } = await readAgenda(reader, facts.agenda.table, days);

  return {
    attribution: { ...facts.agenda.attribution, date: days.first },
    ...listEvents(found, places, facts, days),
    problems,
  };
}
