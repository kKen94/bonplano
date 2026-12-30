import { lettersOf } from 'core';
import { EATERY, SAME_PLACE_KM } from '../constants/map.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import { kmBetween } from './distance.helper.ts';

/**
 * Takes away the places that the map has twice, as a point and as the walls around it, or because two people drew them.
 * Whoever reports a place would have to pick one of the two, and what people say of it would be split.
 *
 * @param map what there is in a city.
 * @param shown the ids of the places that the app proposes. Of two that are the same place this one stays and, after it,
 *   the one with an address.
 */
export function withoutTwins<Place extends Pick<MapPlace, 'position' | 'tags'>>(
  map: ReadonlyMap<string, Place>,
  shown: ReadonlySet<string>,
): ReadonlyMap<string, Place> {
  const rank = (id: string, { tags }: Place): number => (shown.has(id) ? 2 : 'addr:street' in tags ? 1 : 0);
  const kept = new Map<string, readonly Place[]>();
  const twins = new Set<string>();

  for (const [id, place] of [...map].sort((one, other) => rank(...other) - rank(...one))) {
    const letters = lettersOf(place.tags['name'] ?? '');
    const namesakes = kept.get(letters) ?? [];

    if (!shown.has(id) && namesakes.some(other => isSamePlace(place, other))) {
      twins.add(id);
    } else {
      kept.set(letters, [...namesakes, place]);
    }
  }

  return new Map([...map].filter(([id]) => !twins.has(id)));
}

/** Tells whether two places with the same name are one: next to a church there can be a bar that is called like it. */
function isSamePlace(one: Pick<MapPlace, 'position' | 'tags'>, other: Pick<MapPlace, 'position' | 'tags'>): boolean {
  return isEatery(one) === isEatery(other) && kmBetween(one.position, other.position) <= SAME_PLACE_KM;
}

function isEatery({ tags }: Pick<MapPlace, 'tags'>): boolean {
  return 'shop' in tags || EATERY.test(tags['amenity'] ?? '');
}
