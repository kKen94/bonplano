import type { Seen } from './seen.model.ts';
import type { DayChoices, StayChoice } from './trip-choices.model.ts';

/** A day of a trip. */
export interface DayInTrip {
  /** With only what can be there. */
  readonly day: DayChoices;
  readonly stay: StayChoice | null;
  readonly isLast: boolean;
}

/** What the rest of the trip means for one of its days. */
export interface RestOfTrip {
  /** What a cent could do elsewhere, in points: below zero when it is better spent than left. */
  readonly price: number;
  /** What the other days have already. */
  readonly seen: Seen;
  /** The most that the day can cost, in cents. */
  readonly most: number;
}
