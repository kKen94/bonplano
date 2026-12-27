import type { DayPart } from './day-part.model.ts';
import type { Position } from './position.model.ts';
import type { RideFare } from './ride-fare.model.ts';
import type { TripChoices } from './trip-choices.model.ts';

/** What a trip has to respect, besides the choices it is given. */
export interface TripTerms {
  readonly people: number;
  /** In cents, for everybody together. */
  readonly budget: number;
  /** What one person pays for one ride; null when nobody knows. */
  readonly rideFare: RideFare | null;
  /** How far it is worth spending, in times what such a trip usually costs there. */
  readonly worthSpending: number;
}

/** The most that each part can take, in cents, before the trip is out of balance. */
export interface TripLimits {
  /** For all the nights together, with the rides. */
  readonly stay: number;
  /** For each of the days. */
  readonly parts: Readonly<Record<DayPart, number>>;
}

/** A trip to put together, with the numbers that stay the same while it is looked for. */
export interface TripProblem {
  readonly choices: TripChoices;
  readonly terms: TripTerms;
  /** What a ride costs to everybody together, in cents. */
  readonly rideCents: number;
  /** How many evenings the trip is worth, by the number of its parts: the points for the money were chosen for one. */
  readonly weight: number;
  /** What there is to spend, in cents: the budget, or less when it is far more than such a trip is worth there. */
  readonly purse: number;
  /** What a cent of the purse is worth, in points, when too much of it is left. */
  readonly centWorth: number;
  /** The most that a single choice costs, in cents, with a ride there and one back. */
  readonly dearest: number;
  readonly limits: TripLimits;
  /** The middle of what is worth going to: a stay had better be near it. Null when there is nowhere to go. */
  readonly middle: Position | null;
}
