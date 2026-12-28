import type { ListedPlace } from 'core';
import type { SortedGems } from './counted-gem.model.ts';

/** What people report of one city, sorted out. */
export interface CityReports {
  readonly gems: SortedGems;
  /** For each place that somebody found closed, how many people did, and the last day. */
  readonly closures: ReadonlyMap<string, NonNullable<ListedPlace['foundClosed']>>;
  /** How many gems are not on the map, and wait for somebody to read them. */
  readonly missing: number;
}
