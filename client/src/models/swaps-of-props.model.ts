import type { PlanInUse } from './plan-in-use.model';
import type { Swap } from './swap.model';

export interface SwapsOfProps {
  readonly use: PlanInUse;
  readonly swap: (swap: Swap) => void;
  /** The day of the stop, or null for the stay. */
  readonly date: string | null;
  readonly id: string;
  readonly name: string;
}
