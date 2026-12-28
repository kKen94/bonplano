import type { MapPlace } from './map-place.model.ts';

/** What OpenStreetMap has in a city, by its id. */
export interface MapReading {
  readonly places: ReadonlyMap<string, MapPlace>;
  /** The day it was so, in Greenwich. */
  readonly date: string;
}
