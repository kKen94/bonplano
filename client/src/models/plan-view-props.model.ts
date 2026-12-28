import type { PlanInUse } from './plan-in-use.model';

export interface PlanViewProps {
  readonly use: PlanInUse;
  /** The day to show, as the address says it: the first one when it is none of them. */
  readonly day: string;
  readonly onShowDay: (date: string) => void;
}
