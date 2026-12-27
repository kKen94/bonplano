import type { Position } from './position.model.ts';

/** What some days of a trip have already. */
export interface Seen {
  /** How many times they go to each place, by its id. */
  readonly places: ReadonlyMap<string, number>;
  /** Where the visits are. */
  readonly spots: readonly Position[];
  /** How many times each style is there. */
  readonly styles: ReadonlyMap<string, number>;
}
