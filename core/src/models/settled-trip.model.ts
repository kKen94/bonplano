import type { DayChoice, StayChoice } from './trip-choices.model.ts';
import type { TripProblem } from './trip-problem.model.ts';

/** A trip that somebody is looking at, as the choices it is made of. */
export interface SettledTrip {
  readonly problem: TripProblem;
  readonly stay: StayChoice | null;
  /** The stops of each day, in order. */
  readonly stops: readonly (readonly DayChoice[])[];
}
