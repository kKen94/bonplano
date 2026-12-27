import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { PlanParts } from '../models/plan-parts.model.ts';

/** Finds the dinner, the event and the drink among the stops of a plan. */
export function partsOf({ stops }: EveningPlan): PlanParts {
  return stops.reduce<PlanParts>((parts, { place }) => ({ ...parts, [place.type]: place }), {
    dinner: null,
    event: null,
    bar: null,
  });
}
