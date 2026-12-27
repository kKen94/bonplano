import type { NightOut } from './evening-pools.model.ts';
import type { Dinner } from './place.model.ts';

export interface PlanParts extends NightOut {
  readonly dinner: Dinner | null;
}
