import type { CityEvent } from './place.model.ts';

/** "With 230 euros you could do this instead." */
export interface BiggerBudget<Plan> {
  readonly budget: number;
  readonly plan: Plan;
}

/** "If you have dinner half an hour earlier, you can catch the concert." */
export interface EarlierDinner<Plan> {
  readonly event: CityEvent;
  /** When dinner would start, in minutes after midnight. */
  readonly start: number;
  readonly plan: Plan;
}
