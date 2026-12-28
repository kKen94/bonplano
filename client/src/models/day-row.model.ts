import type { PlanCost, TripPlace } from 'core';
import type { PlaceLine } from './place-row-props.model';

/** A stop of a day, as the page of a plan shows it. */
export interface DayRow extends PlaceLine {
  readonly place: TripPlace;
  /** What it asks for, for everybody together. */
  readonly costs: readonly PlanCost[];
  /** How to get there from the stop before, or from the stay. Null where the day starts. */
  readonly way: string | null;
}
