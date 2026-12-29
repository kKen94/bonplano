import { readFileSync } from 'node:fs';
import { addDays } from 'core';
import { AGENDA } from '../constants/agenda.ts';
import { MAP_ATTRIBUTION } from '../constants/map.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityEvidence } from '../models/evidence.model.ts';
import type { MadeCity } from '../models/made-city.model.ts';
import type { Reader } from '../models/reader.model.ts';
import type { ReceivedReport } from '../models/received-report.model.ts';
import { listAround, whatCanBeGem } from './around.helper.ts';
import { checkEvidence } from './check-evidence.helper.ts';
import { checkFacts } from './check-facts.helper.ts';
import { reportsOf, tellReports } from './city-reports.helper.ts';
import { dayIn } from './date.helper.ts';
import { withGems } from './gems.helper.ts';
import { makeEvents } from './make-events.helper.ts';
import { makeStays } from './make-stays.helper.ts';
import { askMap, checkMapDate } from './map.helper.ts';
import { listPlaces } from './places.helper.ts';
import { writeCity } from './write-city.helper.ts';

/**
 * Makes the files of a city from the open data, from what was read about it and from what people report.
 *
 * @param folder where `city.json` and `evidence.json` are, and where it writes the other files.
 * @param reader whatever reads from the network.
 * @param reports what people report, of every city.
 * @param now the time it is.
 */
export async function makeCity(
  folder: URL,
  reader: Reader,
  reports: readonly ReceivedReport[],
  now: Date,
): Promise<MadeCity> {
  const facts = JSON.parse(readFileSync(new URL('city.json', folder), 'utf8')) as CityFacts;
  const noted = JSON.parse(readFileSync(new URL('evidence.json', folder), 'utf8')) as CityEvidence;
  const slips = checkEvidence(noted);

  if (slips.length > 0) {
    throw new Error(`what was written by hand has to be corrected first:\n${slips.join('\n')}`);
  }

  const today = dayIn(facts.timeZone, now);
  const days = { first: today, last: addDays(today, AGENDA.daysAhead) };
  const reported = reportsOf(facts, reports, today);
  const map = await askMap(reader, facts, noted.places);
  const gems = whatCanBeGem(map.places, noted.leftOut);
  const evidence = withGems(noted, reported.gems.counted, gems);
  const places = listPlaces(evidence, map.places, reported.closures, facts, today);
  const beds = await makeStays(reader, facts);
  const agenda = await makeEvents(reader, facts, places.found, days);
  const { events, exhibitions } = agenda;
  const onMap = { ...MAP_ATTRIBUTION, date: map.date };

  writeCity(folder, [
    { name: 'places.json', attribution: onMap, lists: { places: places.found } },
    { name: 'map.json', attribution: onMap, lists: { places: listAround(gems, places.found) } },
    {
      name: 'stays.json',
      attribution: beds.attribution,
      facts: { charges: beds.charges },
      lists: { stays: beds.stays },
    },
    { name: 'events.json', attribution: agenda.attribution, lists: { events, exhibitions } },
  ]);

  const { problems, summary } = tellReports(reported, evidence);
  const toLookAt = [
    ...problems,
    ...checkFacts(facts, days.last),
    ...checkMapDate(map.date, today),
    ...places.problems,
    ...beds.problems,
    ...agenda.problems,
  ];

  return {
    isAllRight: reported.gems.waiting.length === 0,
    text: [
      `## ${facts.name}, ${today}\n`,
      `${places.found.length} places, ${beds.stays.length} stays, ${events.length} events and ${exhibitions.length} exhibitions.\n`,
      ...summary,
      ...(toLookAt.length === 0 ? [] : ['To look at:\n', ...toLookAt.map(line => `- ${line}`), '']),
      '',
    ].join('\n'),
  };
}
