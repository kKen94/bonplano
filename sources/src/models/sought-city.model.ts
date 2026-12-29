import type { WrittenNames } from './written-name.model.ts';

/** What says that a page is about a city. */
export interface SoughtCity {
  /** Its id on the map. */
  readonly id: string;
  /** What it is called, in the languages of the guides. */
  readonly names: readonly string[];
  /** How its places can be written. */
  readonly places: WrittenNames;
}
