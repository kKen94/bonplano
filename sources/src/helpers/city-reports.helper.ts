import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityReports } from '../models/city-reports.model.ts';
import type { CityEvidence } from '../models/evidence.model.ts';
import type { ReceivedReport } from '../models/received-report.model.ts';
import { findClosures } from './closures.helper.ts';
import { sortGems } from './gems.helper.ts';

/**
 * Sorts out what people report of a city.
 *
 * @param reports the reports of every city.
 * @param today the day it is there, as "2026-12-27".
 */
export function reportsOf(
  { id, reportsChecked = [] }: Pick<CityFacts, 'id' | 'reportsChecked'>,
  reports: readonly ReceivedReport[],
  today: string,
): CityReports {
  const here = reports.filter(({ report }) => report.city === id);

  return {
    gems: sortGems(here, reportsChecked),
    closures: findClosures(here, today),
    missing: here.filter(({ report }) => report.kind === 'missing').length,
  };
}

/**
 * Tells what people report of a city, for the page of a run. That page is public: no word of theirs is in it.
 *
 * @param evidence what is known of the city, with the gems that count.
 * @returns how much there is, empty when there is nothing, and what somebody has to look at.
 */
export function tellReports(
  { closures, gems, missing }: CityReports,
  { places }: CityEvidence,
): { readonly summary: readonly string[]; readonly problems: readonly string[] } {
  const names = new Map(places.map(({ id, name }) => [id, name]));
  // Whoever sends a report can write any place in it.
  const counted = gems.counted.filter(({ place }) => names.has(place)).length;
  const summary =
    counted + missing === 0
      ? []
      : [
          `People reported ${counted} gems that count, and ${missing} that are not on the map: somebody has to read those.\n`,
        ];

  return {
    summary,
    problems: [
      ...gems.waiting.map(
        ({ count, day }) =>
          `${count} gems arrived on ${day}, and they wait: look at them, and then write that day in "reportsChecked"`,
      ),
      ...[...closures].flatMap(([id, { last, people }]) => {
        const name = names.get(id);

        return name === undefined
          ? []
          : [`${name}: ${people} of who went there found it closed, the last time on ${last}`];
      }),
    ],
  };
}
