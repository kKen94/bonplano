import type { ListedPlace, MapEntry } from 'core';
import { CHAIN_TAGS, GONE, SAME_STREET_KM } from '../constants/map.ts';
import type { CityEvidence } from '../models/evidence.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import { addressOf } from './address.helper.ts';
import { kmBetween } from './distance.helper.ts';
import { isSameName } from './name.helper.ts';
import { withoutTwins } from './twins.helper.ts';

/** Takes away the chains, what closed, and what is not proposed whoever reports it. */
export function whatCanBeGem(
  map: ReadonlyMap<string, MapPlace>,
  leftOut: CityEvidence['leftOut'],
): ReadonlyMap<string, MapPlace> {
  return new Map(
    [...map].filter(([, { tags }]) => {
      const isGone = Object.keys(tags).some(tag => GONE.test(tag));
      const isLeftOut = leftOut.some(({ name }) => isSameName(name, tags['name'] ?? ''));

      return !isGone && !isLeftOut && !CHAIN_TAGS.some(tag => tag in tags);
    }),
  );
}

/**
 * Lists what somebody can report in a city, as they look for it: by its name.
 *
 * @param map what can be a gem there.
 * @param listed the places that the app proposes, with the name that it shows: some of them are not on the map.
 */
export function listAround(
  map: ReadonlyMap<string, MapPlace>,
  listed: readonly Pick<ListedPlace, 'id' | 'name' | 'address'>[],
): readonly MapEntry[] {
  const shown = new Set(listed.map(({ id }) => id));
  const streets = [...map.values()].filter(({ tags }) => 'addr:street' in tags);

  return [
    ...listed.map(({ address, id, name }) => ({ id, name, address, near: null })),
    ...[...withoutTwins(map, shown)]
      .filter(([id]) => !shown.has(id))
      .flatMap(([id, place]) => {
        const { name } = place.tags;
        const address = addressOf(place);
        const near = address === null ? nearestStreet(place, streets) : null;

        // Nobody can look for a place without a name.
        return name === undefined ? [] : [{ id, name, address, near }];
      }),
  ];
}

function nearestStreet({ position }: MapPlace, streets: readonly MapPlace[]): string | null {
  let nearest: MapPlace | null = null;
  let distance = SAME_STREET_KM;

  for (const place of streets) {
    const km = kmBetween(position, place.position);

    if (km <= distance) {
      nearest = place;
      distance = km;
    }
  }

  return nearest?.tags['addr:street'] ?? null;
}
