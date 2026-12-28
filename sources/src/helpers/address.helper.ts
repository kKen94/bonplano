import type { MapPlace } from '../models/map-place.model.ts';

/** The street and the number of a place, as the map writes them. Null when it does not. */
export function addressOf({ tags }: Pick<MapPlace, 'tags'>): string | null {
  const street = tags['addr:street'];
  const number = tags['addr:housenumber'];

  return street === undefined ? null : [street, number].filter(part => part !== undefined).join(' ');
}
