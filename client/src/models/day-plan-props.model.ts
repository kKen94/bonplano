import type { PlannedDay } from 'core';
import type { PlanInUse } from './plan-in-use.model';

export interface DayPlanProps {
  readonly use: PlanInUse;
  readonly day: PlannedDay;
  /** What each stop costs to everybody together, in their order, in whole euros. */
  readonly amounts: readonly number[];
}
