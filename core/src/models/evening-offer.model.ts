import type { Bar, Dinner, EveningEvent, Stay } from './evening-place.model.ts';

/** What one person pays for one ride by public transport. */
interface RideFare {
  readonly amount: number;
  /** True when it is what a ride usually costs, and the city's fare is not known. */
  readonly estimated: boolean;
  readonly url: string;
  /** The day it was read, as "2026-12-27". */
  readonly date: string;
}

/**
 * What a city offers on one evening. Whoever fills it in has already left out the chains, what nobody recommends, and
 * what cannot be put in a plan: a place that is not on the map, or whose price nobody can even estimate.
 */
export interface EveningOffer {
  readonly stays: readonly Stay[];
  readonly dinners: readonly Dinner[];
  readonly bars: readonly Bar[];
  /** What starts from the late afternoon on: a morning market is not part of an evening. */
  readonly events: readonly EveningEvent[];
  /** The earliest time people have dinner there, in minutes after midnight: the app never suggests an earlier one. */
  readonly earliestDinner: number;
  /** Null when nobody knows it: then a plan that needs a ride says that the total is without it. */
  readonly rideFare: RideFare | null;
}
