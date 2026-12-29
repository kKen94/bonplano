import type { Purpose } from 'core';
import { CATEGORIES_ON_MAP } from '../constants/map.ts';
import { GEMS_IN_A_DAY } from '../constants/reports.ts';
import type { CountedGem, SortedGems } from '../models/counted-gem.model.ts';
import type { CityEvidence, NotedEvidence, NotedPlace } from '../models/evidence.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import type { ReceivedReport } from '../models/received-report.model.ts';

/**
 * Tells the gems that count from the ones that arrived on an odd day, which somebody has to look at first (ADR 0021).
 *
 * @param reports the reports of one city.
 * @param checked the days that somebody has already looked at.
 */
export function sortGems(reports: readonly ReceivedReport[], checked: readonly string[]): SortedGems {
  const gems = reports.flatMap(({ day, report }) =>
    report.kind === 'gem' ? [{ day, place: report.place, purposes: report.purposes }] : [],
  );
  const waiting = [...new Set(gems.map(({ day }) => day))]
    .map(day => ({ day, count: gems.filter(gem => gem.day === day).length }))
    .filter(({ count, day }) => count > GEMS_IN_A_DAY && !checked.includes(day));

  return { counted: gems.filter(gem => !waiting.some(({ day }) => day === gem.day)), waiting };
}

/**
 * Adds what people report to what was read about a city.
 *
 * @param gems the ones that count.
 * @param around what is on the map, without the chains and without what closed.
 * @returns the evidence, with one place more for each that nobody had read about. A gem of a place that is not there any
 *   more changes nothing.
 */
export function withGems(
  evidence: CityEvidence,
  gems: readonly CountedGem[],
  around: ReadonlyMap<string, MapPlace>,
): CityEvidence {
  const places = new Map(evidence.places.map(place => [place.id, place]));

  for (const { day, place: id, purposes } of gems) {
    const onMap = around.get(id);
    const place = places.get(id) ?? newPlace(id, onMap);

    if (place !== null) {
      const more = purposes.map(purpose => [purpose, addReport(place.evidence[purpose], day, purpose, onMap)] as const);

      places.set(id, { ...place, evidence: { ...place.evidence, ...Object.fromEntries(more) } });
    }
  }

  return { ...evidence, places: [...places.values()] };
}

function newPlace(id: string, onMap: MapPlace | undefined): NotedPlace | null {
  const name = onMap?.tags['name'];

  return name === undefined ? null : { id, name, evidence: {} };
}

function addReport(
  noted: NotedEvidence | undefined,
  day: string,
  purpose: Purpose,
  onMap: MapPlace | undefined,
): NotedEvidence {
  const its = noted ?? { voices: [], ...categoriesOf(purpose, onMap) };

  return { ...its, gemReports: [...(its.gemReports ?? []), { date: day }] };
}

/** What the map says that it is, for the bars and the things to see, which people choose by their kind. */
function categoriesOf(purpose: Purpose, onMap: MapPlace | undefined): Pick<NotedEvidence, 'categories'> {
  const known = CATEGORIES_ON_MAP[purpose]?.find(({ is, tag }) => is.test(onMap?.tags[tag] ?? ''));

  return known === undefined ? {} : { categories: [known.category] };
}
