import type { Purpose } from 'core';
import { CATEGORIES_ON_MAP } from '../constants/map.ts';
import type { NotedEvidence } from '../models/evidence.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';

/** What the map says that a place is, for the bars and the things to see, which people choose by their kind. */
export function categoriesOf(purpose: Purpose, onMap: MapPlace | undefined): Pick<NotedEvidence, 'categories'> {
  const known = CATEGORIES_ON_MAP[purpose]?.find(({ is, tag }) => is.test(onMap?.tags[tag] ?? ''));

  return known === undefined ? {} : { categories: [known.category] };
}
