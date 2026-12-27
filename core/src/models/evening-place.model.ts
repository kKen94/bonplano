import type { Charge } from './charge.model.ts';
import type { Position } from './position.model.ts';
import type { TimeSpan } from './time-span.model.ts';

interface PricedPlace {
  readonly id: string;
  readonly position: Position;
  /**
   * How good it is beside the places that could stand in for it, from 0 to 100. A trattoria is compared with the other
   * trattorias and a concert with the other events, so a plan can add them up.
   */
  readonly quality: number;
  /** What the night costs to everybody together, for a stay; what one person spends, for any other place. */
  readonly price: number;
  /** True when it is what such places usually cost, and nobody knows the price of this one. */
  readonly priceEstimated: boolean;
  /** What is asked on top of the price. */
  readonly charges: readonly Charge[];
}

/** A place that keeps opening hours. */
interface PlaceWithHours extends PricedPlace {
  /** When it is open that evening: empty when it is closed, null when nobody knows. */
  readonly open: readonly TimeSpan[] | null;
}

export type DinnerKind = 'restaurant' | 'pizza' | 'street-food';

export interface Stay extends PricedPlace {
  readonly type: 'stay';
  /** How many people can sleep there. */
  readonly sleeps: number;
}

export interface Dinner extends PlaceWithHours {
  readonly type: 'dinner';
  readonly kind: DinnerKind;
  readonly cuisine: string;
}

/** Any place to have a drink, before or after the rest. */
export interface Bar extends PlaceWithHours {
  readonly type: 'bar';
  readonly categories: readonly string[];
}

/** Something that happens that evening, at its own time: a concert, a guided tour, a village fair. */
export interface EveningEvent extends PricedPlace {
  readonly type: 'event';
  readonly categories: readonly string[];
  readonly time: TimeSpan;
  /** True when it is how long such events usually last, and nobody says when this one ends. */
  readonly endEstimated: boolean;
}
