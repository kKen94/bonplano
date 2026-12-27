/** What one person pays for one ride by public transport. */
export interface RideFare {
  readonly amount: number;
  /** True when it is what a ride usually costs, and the city's fare is not known. */
  readonly estimated: boolean;
  readonly url: string;
  /** The day it was read, as "2026-12-27". */
  readonly date: string;
}
