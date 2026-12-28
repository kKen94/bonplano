import type { PlanCost } from 'core';

export interface BillProps {
  /** What one place asks for, for everybody together. */
  readonly costs: readonly PlanCost[];
  /** True when it is on a card already, and has to stand out from it. */
  readonly sunk: boolean;
}
