import { type ListedHours, type ListedPlace, readOpeningHours } from 'core';
import { GONE } from '../constants/map.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityEvidence, NotedPlace } from '../models/evidence.model.ts';
import type { Findings } from '../models/findings.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import { addressOf } from './address.helper.ts';
import type { findClosures } from './closures.helper.ts';
import { isSameName } from './name.helper.ts';
import { findUses } from './uses.helper.ts';

/**
 * Puts together what people recommend in a city and where the map says it is.
 *
 * @param evidence what was read about the city.
 * @param map the places of the evidence, as OpenStreetMap has them today.
 * @param closures the places that somebody found closed.
 * @param facts what holds for the whole city.
 * @param today the day of the question, as "2026-12-27".
 * @returns the places that can go in a plan, and what somebody has to look at: a place that closed or changed its name
 *   is not listed until they do.
 */
export function listPlaces(
  evidence: CityEvidence,
  map: ReadonlyMap<string, MapPlace>,
  closures: ReturnType<typeof findClosures>,
  facts: CityFacts,
  today: string,
): Findings<ListedPlace> {
  const uses = findUses(evidence, map, facts, today);
  const found: ListedPlace[] = [];
  const problems: string[] = [];

  for (const noted of evidence.places) {
    const { id, name, website = null } = noted;
    const its = uses.get(id);

    if (its === undefined) {
      continue;
    }

    const where = noted.where ?? findOnMap(noted, map.get(id));

    if (typeof where === 'string') {
      problems.push(`${name}: ${where}`);
      continue;
    }

    const hours = noted.hours ?? hoursOnMap(map.get(id));
    const isReadable = hours === null || readOpeningHours(hours.text) !== null;

    if (!isReadable) {
      problems.push(`${name}: nobody can read its hours, "${hours.text}"`);
    }

    const foundClosed = closures.get(id) ?? null;

    found.push({ id, name, website, ...where, hours: isReadable ? hours : null, foundClosed, uses: its });
  }

  return { found, problems };
}

/** Where the map says that a place is or, when something changed, what somebody has to look at. */
function findOnMap(
  { name, nameOnMap = name }: NotedPlace,
  onMap: MapPlace | undefined,
): Pick<ListedPlace, 'address' | 'position'> | string {
  if (onMap === undefined) {
    return 'it is not on the map any more';
  }

  const { position, tags } = onMap;
  const now = tags['name'] ?? null;

  if (Object.keys(tags).some(tag => GONE.test(tag))) {
    return 'the map says it is closed';
  }

  if (now !== nameOnMap && !isSameName(now ?? '', nameOnMap ?? '')) {
    return `the map calls it "${now ?? ''}" now`;
  }

  return { address: addressOf(onMap), position };
}

function hoursOnMap(onMap: MapPlace | undefined): ListedHours | null {
  const text = onMap?.tags['opening_hours'];

  return onMap === undefined || text === undefined ? null : { text, url: onMap.url, date: onMap.date };
}
