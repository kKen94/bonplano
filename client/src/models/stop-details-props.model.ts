import type { PlanCost } from 'core';
import type { PlanInUse } from './plan-in-use.model';
import type { StopFacts } from './stop-facts.model';

export interface StopDetailsProps {
  readonly use: PlanInUse;
  /** The day of the stop, as "2026-12-27", or null for the stay. */
  readonly date: string | null;
  readonly id: string;
  readonly name: string;
  readonly about: StopFacts;
  readonly costs: readonly PlanCost[];
}
