import type { Purse } from './purse.model.ts';
import type { RideFare } from './ride-fare.model.ts';

/** What an evening has to respect, besides the choices it is given. */
export interface EveningTerms {
  readonly people: number;
  /** When dinner starts, or the evening if there is no dinner, in minutes after midnight. */
  readonly start: number;
  /** In cents, for everybody together. */
  readonly budget: number;
  /** What one person pays for one ride; null when nobody knows. */
  readonly rideFare: Pick<RideFare, 'amount' | 'estimated'> | null;
  /** How far it is worth spending, in times what such an evening usually costs there. */
  readonly worthSpending: number;
  /** How many points an evening loses for every hundredth of that cost it leaves in the purse. */
  readonly unspentWeight: number;
  /** How many points it loses for every hundredth of what it costs that is out of balance. */
  readonly imbalanceWeight: number;
}

/** An evening to put together, with the numbers that stay the same while it is looked for. */
export interface EveningProblem extends EveningTerms, Purse {
  /** What a night out usually costs there to everybody together, in cents. None when they are all free. */
  readonly usualNightOut: number;
}
