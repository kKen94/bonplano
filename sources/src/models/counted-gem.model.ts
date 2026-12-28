import type { Purpose } from 'core';

/** A gem that somebody reported, once it counts. */
export interface CountedGem {
  readonly day: string;
  readonly place: string;
  readonly purposes: readonly Purpose[];
}

/** The gems of a city: the ones that count, and the days on which there were too many, which somebody has to look at. */
export interface SortedGems {
  readonly counted: readonly CountedGem[];
  readonly waiting: readonly { readonly day: string; readonly count: number }[];
}
