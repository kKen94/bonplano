/** What something costs in a place. */
export interface Price {
  /**
   * What the amount is for. Only equal items are compared, so it can be a dish, a whole meal, a ticket, or the level that
   * one guide gives, from 1 to 4: the unit does not matter, as long as it is the same for everybody.
   */
  readonly item: string;
  /** Zero is a price too: the ticket of a free museum. */
  readonly amount: number;
  readonly url: string;
  /** The day it was true, as "2026-12-25": the day of the article, or the one when the menu was read. */
  readonly date: string;
}

/** A price beside what the same thing usually costs in the other places. */
export interface ComparedPrice extends Price {
  readonly usual: number;
}
