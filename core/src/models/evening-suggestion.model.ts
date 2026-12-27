import type { EveningEvent } from './evening-place.model.ts';
import type { EveningPlan } from './evening-plan.model.ts';

/** "With 230 euros you could do this instead." */
export interface BiggerBudget {
  readonly budget: number;
  readonly plan: EveningPlan;
}

/** "If you have dinner half an hour earlier, you can catch the concert." */
export interface EarlierDinner {
  readonly event: EveningEvent;
  /** When dinner would start, in minutes after midnight. */
  readonly start: number;
  readonly plan: EveningPlan;
}
