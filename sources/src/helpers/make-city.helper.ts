import { readFileSync } from 'node:fs';
import { AGENDA, BEDS_ATTRIBUTION, MAP_ATTRIBUTION } from '../constants.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityEvidence } from '../models/evidence.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { readAgenda } from './agenda.helper.ts';
import { askBeds } from './beds.helper.ts';
import { checkEvidence } from './check-evidence.helper.ts';
import { checkFacts } from './check-facts.helper.ts';
import { addDays, dayIn } from './date.helper.ts';
import { listEvents } from './events.helper.ts';
import { askMap } from './map.helper.ts';
import { listPlaces } from './places.helper.ts';
import { listStays } from './stays.helper.ts';
import { writeCity } from './write-city.helper.ts';

/**
 * Makes the files of a city from the open data and from what was read about it.
 *
 * @param folder where `city.json` and `evidence.json` are, and where it writes the other files.
 * @param reader whatever reads from the network.
 * @param now the time it is.
 * @returns what to tell whoever asked for them, in Markdown: how much there is, and what to look at.
 */
export async function makeCity(folder: URL, reader: Reader, now: Date): Promise<string> {
  const facts = JSON.parse(readFileSync(new URL('city.json', folder), 'utf8')) as CityFacts;
  const evidence = JSON.parse(readFileSync(new URL('evidence.json', folder), 'utf8')) as CityEvidence;
  const slips = checkEvidence(evidence);

  if (slips.length > 0) {
    throw new Error(`what was written by hand has to be corrected first:\n${slips.join('\n')}`);
  }

  const today = dayIn(facts.timeZone, now);
  const days = { first: today, last: addDays(today, AGENDA.daysAhead) };
  const places = listPlaces(evidence, await askMap(reader, evidence.places), facts, today);
  const beds = await askBeds(reader, facts.bedsArea);
  const stays = listStays(beds.listings, facts, beds.date);
  const agenda = await readAgenda(reader, facts.agenda.table, days);
  const { events, exhibitions } = listEvents(agenda.found, places.found, facts, days);

  writeCity(folder, [
    { name: 'places.json', attribution: { ...MAP_ATTRIBUTION, date: today }, lists: { places: places.found } },
    { name: 'stays.json', attribution: { ...BEDS_ATTRIBUTION, date: beds.date }, lists: { stays } },
    {
      name: 'events.json',
      attribution: { ...facts.agenda.attribution, date: today },
      lists: { events, exhibitions },
    },
  ]);

  const problems = [...checkFacts(facts, days.last), ...places.problems, ...agenda.problems];

  return [
    `## ${facts.name}, ${today}\n`,
    `${places.found.length} places, ${stays.length} stays, ${events.length} events and ${exhibitions.length} exhibitions.\n`,
    ...(problems.length === 0 ? [] : ['To look at:\n', ...problems.map(problem => `- ${problem}`), '']),
    '',
  ].join('\n');
}
