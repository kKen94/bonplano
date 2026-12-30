import type { Attribution } from 'core';

/** The list of the files of the base. */
export interface BaseIndex {
  /** Whose data they are, and the day of each source: whoever shows a place shows this too. */
  readonly attributions: Readonly<Record<'map' | 'overture', Attribution>>;
  /** How many places each part of the world has, by its name. The ones without places are not there. */
  readonly files: Readonly<Record<string, number>>;
}
