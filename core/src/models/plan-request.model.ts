import type { MealKind } from './place.model.ts';
import type { StayKind } from './stay-kind.model.ts';

/** What somebody says whatever they ask for, an evening or a trip. */
export interface PlanRequest {
  /** The most they want to spend, all together. */
  readonly budget: number;
  readonly people: number;
  /** Where they would sleep, when they need a bed. Empty when any kind of place will do. */
  readonly stayKinds: readonly StayKind[];
  /** Empty when any kind of dinner will do. */
  readonly dinnerKinds: readonly MealKind[];
  /** The events they feel like. Empty when any will do. */
  readonly eventCategories: readonly string[];
  /** The places for a drink they feel like. Empty when any will do. */
  readonly barCategories: readonly string[];
  /** The ids of the places they do not want, such as one they found closed. */
  readonly without: readonly string[];
  /** True when they would rather use all the money and go up a level than have some left. */
  readonly spendMore: boolean;
}
