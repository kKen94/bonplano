import type { TripPlan } from 'core';

/** What tells a plan from the others of the same question: no two of them have the same places. */
export function planKey({ days, stay }: TripPlan): string {
  return [stay?.id, ...days.flatMap(({ stops }) => stops.map(({ place }) => place.id))].join('.');
}
