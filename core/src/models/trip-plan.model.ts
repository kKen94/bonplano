import type { DayPart } from './day-part.model.ts';
import type { EveningStop } from './evening-plan.model.ts';
import type { Breakfast, Lunch, Stay, Visit } from './place.model.ts';
import type { PlanCost } from './plan-cost.model.ts';
import type { TimeSpan } from './time-span.model.ts';
import type { Way } from './way.model.ts';

export type TripPlace = Breakfast | Visit | Lunch | EveningStop;

/** A place that opens and closes: an event has its own time instead. */
export type TripPlaceWithHours = Exclude<TripPlace, { readonly type: 'event' }>;

export interface TripStop extends TimeSpan {
  /** The part of the day it fills. An evening can have two stops. */
  readonly part: DayPart;
  readonly place: TripPlace;
  /** The way from the stop before, or from the stay. Null when the day starts here. */
  readonly way: Way | null;
}

export interface PlannedDay {
  /** As "2026-12-27". */
  readonly date: string;
  /** In the order they happen. */
  readonly stops: readonly TripStop[];
  /** The way from the last stop to the stay. Null when they do not sleep there that night. */
  readonly wayBack: Way | null;
  /** The parts somebody asked for that are left free: nothing good enough is open, near enough and within the budget. */
  readonly missing: readonly DayPart[];
  readonly costs: readonly PlanCost[];
  /** What the day costs, for everybody together, without the stay. */
  readonly total: number;
}

/** Half a day, a day or longer, from the arrival to the departure. */
export interface TripPlan {
  readonly stay: Stay | null;
  /** What the stay costs, for all the nights. */
  readonly stayCosts: readonly PlanCost[];
  readonly days: readonly PlannedDay[];
  /** What everything costs, for everybody together. It is never above the budget. */
  readonly total: number;
  /** True when it takes a ride and nobody knows the fare: the app says that the total is without it. */
  readonly ridesNotIncluded: boolean;
  /** False when a part takes much more of the money than usual: a dear room, and then a week of sandwiches. */
  readonly balanced: boolean;
}
