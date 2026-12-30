import type { Purpose } from 'core';
import { USE_ON_MAP } from '../constants/judging.ts';
import type { MapPlace } from '../models/map-place.model.ts';

/** What a place is for, by what the map calls it. Undefined when no plan has a place like that. */
export function useOnMap(place: Pick<MapPlace, 'tags'> | undefined): Purpose | undefined {
  return USE_ON_MAP.find(({ is, tag }) => is.test(place?.tags[tag] ?? ''))?.use;
}
