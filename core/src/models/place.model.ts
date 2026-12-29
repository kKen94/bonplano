import type { Charge } from './charge.model.ts';
import type { DayHours } from './day-hours.model.ts';
import type { Position } from './position.model.ts';
import type { StayKind } from './stay-kind.model.ts';
import type { TimeSpan } from './time-span.model.ts';

interface PricedPlace {
  readonly id: string;
  readonly position: Position;
  /**
   * How good it is beside the places that could stand in for it, from 0 to 100. A trattoria is compared with the other
   * trattorias and a concert with the other events, so a plan can add them up.
   */
  readonly quality: number;
  /** What one night costs to everybody together, for a stay; what one person spends, for any other place. */
  readonly price: number;
  /** True when it is what such places usually cost, and nobody knows the price of this one. */
  readonly priceEstimated: boolean;
  /** What is asked on top of the price. */
  readonly charges: readonly Charge[];
}

/** A place that keeps opening hours: here are the ones of that day. */
interface PlaceWithHours extends PricedPlace, DayHours {}

export type MealKind = 'restaurant' | 'pizza' | 'street-food';

interface Meal extends PlaceWithHours {
  readonly kind: MealKind;
  readonly cuisine: string;
}

export interface Stay extends Omit<PricedPlace, 'charges'> {
  readonly type: 'stay';
  /** The tourist tax of its city. Null when nobody knows whether there is one: then the bill is without it. */
  readonly charges: readonly Charge[] | null;
  readonly kind: StayKind;
  /** How many people can sleep there. */
  readonly sleeps: number;
}

export interface Breakfast extends PlaceWithHours {
  readonly type: 'breakfast';
}

/** The same place as at dinner, or another: its price can be the one of a menu that is there only at lunch. */
export interface Lunch extends Meal {
  readonly type: 'lunch';
}

export interface Dinner extends Meal {
  readonly type: 'dinner';
}

/** Something to see by day, at any time while it is open: a museum, a view, a park, a market. */
export interface Visit extends PlaceWithHours {
  readonly type: 'visit';
  readonly categories: readonly string[];
  /** How long it usually takes, in minutes. */
  readonly minutes: number;
  /** True for what will not be there for long, such as a market or an exhibition. */
  readonly passing: boolean;
}

/** Any place to have a drink, before or after the rest. */
export interface Bar extends PlaceWithHours {
  readonly type: 'bar';
  readonly categories: readonly string[];
}

/** Something that happens that day, at its own time: a concert, a guided tour, a village fair. */
export interface CityEvent extends PricedPlace {
  readonly type: 'event';
  readonly categories: readonly string[];
  readonly time: TimeSpan;
  /** True when it is how long such events usually last, and nobody says when this one ends. */
  readonly endEstimated: boolean;
}
