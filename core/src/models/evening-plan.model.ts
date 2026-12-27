import type { ChargeName } from './charge.model.ts';
import type { Bar, Dinner, EveningEvent, Stay } from './evening-place.model.ts';
import type { TimeSpan } from './time-span.model.ts';

export type EveningStop = Dinner | Bar | EveningEvent;

/** How to get from one place to the next. */
export interface Way {
  readonly minutesOnFoot: number;
  /** True when it is too far to walk, and it takes a ride. */
  readonly ride: boolean;
}

interface PlannedStop extends TimeSpan {
  readonly place: EveningStop;
  /** The way from the stop before, or from the stay. Null when the evening starts here. */
  readonly way: Way | null;
}

/** One line of the bill, for everybody together. */
export interface PlanCost {
  readonly name: 'price' | 'rides' | ChargeName;
  /** The place that asks for it. Null for the rides. */
  readonly placeId: string | null;
  readonly amount: number;
  readonly estimated: boolean;
}

/** One evening, from its first stop to its last. */
export interface EveningPlan {
  readonly stay: Stay | null;
  /** In the order they happen. */
  readonly stops: readonly PlannedStop[];
  /** The way from the last stop to the stay. Null without a stay. */
  readonly wayBack: Way | null;
  readonly costs: readonly PlanCost[];
  /** What everything costs, for everybody together. It is never above the budget. */
  readonly total: number;
  /** True when it takes a ride and nobody knows the fare: the app says that the total is without it. */
  readonly ridesNotIncluded: boolean;
  /** False when a part takes much more of the money than usual: a dear room, and then a slice of pizza. */
  readonly balanced: boolean;
  /** Lets one plan be compared with another. People never see it. */
  readonly score: number;
}
