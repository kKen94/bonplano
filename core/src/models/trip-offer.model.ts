import type { DayPart, PartTime } from './day-part.model.ts';
import type { Bar, Breakfast, CityEvent, Dinner, Lunch, Stay, Visit } from './place.model.ts';
import type { RideFare } from './ride-fare.model.ts';

/** What there is on one day, with the hours of that day. */
export interface DayOffer {
  /** As "2026-12-27". */
  readonly date: string;
  readonly breakfasts: readonly Breakfast[];
  readonly visits: readonly Visit[];
  readonly lunches: readonly Lunch[];
  readonly dinners: readonly Dinner[];
  readonly bars: readonly Bar[];
  /** At any time of the day. */
  readonly events: readonly CityEvent[];
}

/**
 * What a city offers to somebody who is there for half a day, a day or longer. As for an evening, whoever fills it in
 * has already left out the chains, what nobody recommends and what cannot be put in a plan.
 */
export interface TripOffer {
  /** Free for all the nights of the trip. */
  readonly stays: readonly Stay[];
  /** One for every day of the trip. */
  readonly days: readonly DayOffer[];
  /** When people there have breakfast, lunch and dinner, and go out: it is not the same hour in Seville and in Oslo. */
  readonly times: Readonly<Record<DayPart, PartTime>>;
  /** Null when nobody knows it: then a plan that needs a ride says that the total is without it. */
  readonly rideFare: RideFare | null;
}
