import type { Dinner } from '../models/evening-place.model.ts';
import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { NightOut } from '../models/evening-pools.model.ts';

interface PlanParts extends NightOut {
  readonly dinner: Dinner | null;
}

/** Finds the dinner, the event and the drink among the stops of a plan. */
export function partsOf({ stops }: EveningPlan): PlanParts {
  return stops.reduce<PlanParts>((parts, { place }) => ({ ...parts, [place.type]: place }), {
    dinner: null,
    event: null,
    bar: null,
  });
}
