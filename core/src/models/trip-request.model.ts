import type { DayPart } from './day-part.model.ts';
import type { MealKind } from './place.model.ts';
import type { PlanRequest } from './plan-request.model.ts';
import type { TimeSpan } from './time-span.model.ts';

/** One day of a trip: from when to when somebody is there, and what they want of it. */
export interface TripDay extends TimeSpan {
  /** As "2026-12-27". */
  readonly date: string;
  readonly parts: readonly DayPart[];
}

/** What somebody asks for, when they ask for half a day, a day or longer. */
export interface TripRequest extends PlanRequest {
  /** One for every day, from the one they arrive to the one they leave: they sleep there between one and the next. */
  readonly days: readonly TripDay[];
  /** False when they already have somewhere to sleep. */
  readonly stay: boolean;
  /** When they want to have dinner, in minutes after midnight. Null when any time will do. */
  readonly dinnerAt: number | null;
  /** Empty when any kind of lunch will do. */
  readonly lunchKinds: readonly MealKind[];
  /** What they feel like seeing by day. Empty when anything will do. */
  readonly visitCategories: readonly string[];
}
