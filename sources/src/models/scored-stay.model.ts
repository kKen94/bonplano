import type { Listing } from './listing.model.ts';

/** A bed beside the others: only the order of the scores counts. */
export interface ScoredStay {
  readonly listing: Listing;
  /** What a usual night costs, neither during a fair nor in the emptiest week. */
  readonly price: number;
  readonly score: number;
}
