import type { Position } from 'core';
import { BASE_FILES } from '../constants/base.ts';
import { areaOf } from './area.helper.ts';

/**
 * Cuts a part of the world into smaller ones, until none has more places than a file should.
 *
 * @param area the name of the part, which says where it is.
 * @returns the parts that have some places, by their names: the ones of the parts of a part begin with its own.
 */
export function cutArea<Place extends Position>(
  area: string,
  places: readonly Place[],
  { deepest, places: most }: { readonly deepest: number; readonly places: number } = BASE_FILES,
): ReadonlyMap<string, readonly Place[]> {
  if (places.length === 0) {
    return new Map();
  }

  if (places.length <= most || area.length >= deepest) {
    return new Map([[area, places]]);
  }

  const parts = Map.groupBy(places, place => areaOf(place, area.length + 1));

  return new Map([...parts].flatMap(([part, its]) => [...cutArea(part, its, { deepest, places: most })]));
}
