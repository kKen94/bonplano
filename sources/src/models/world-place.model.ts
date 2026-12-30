import type { MapPlace } from './map-place.model.ts';

/** A place of the world. A city has its places by their id, and here they are too many. */
export interface WorldPlace extends Pick<MapPlace, 'position' | 'tags' | 'date'> {
  /** The one of the map, such as "n1704157708" for a point. */
  readonly id: string;
}
