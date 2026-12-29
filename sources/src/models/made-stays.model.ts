import type { Attribution, Charge, ListedStay } from 'core';

/** Where one can sleep in a city, and what is asked on top of it. */
export interface MadeStays {
  /** Null when nobody publishes the beds of that city. */
  readonly attribution: Attribution | null;
  /** Null when nobody knows whether something is asked. */
  readonly charges: readonly Charge[] | null;
  readonly stays: readonly ListedStay[];
  /** One line for each thing to look at. */
  readonly problems: readonly string[];
}
