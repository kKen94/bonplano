import { MEALS, NEW_ENOUGH, PROPOSALS } from '../constants.ts';
import type { TripChoices } from '../models/trip-choices.model.ts';
import type { TripOffer } from '../models/trip-offer.model.ts';
import type { TripPlan } from '../models/trip-plan.model.ts';
import type { TripRequest } from '../models/trip-request.model.ts';
import { placesIn, toTripPlan } from './trip-plan.helper.ts';
import { problemFor } from './trip-problem.helper.ts';
import { bestTrip } from './trip-search.helper.ts';
import { unlikeTrips } from './unlike-trips.helper.ts';

/**
 * Proposes the trips one at a time, so the first one can be shown while the others are still to be found.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for: half a day, a day or longer.
 * @param first a trip to start from, such as one that the app has suggested. Without it, the best one is the first.
 * @returns up to PROPOSALS trips, each as good as possible and unlike the ones before it. None when nothing fits.
 */
export function* proposeTrips(
  offer: TripOffer,
  request: TripRequest,
  first: TripPlan | null = null,
): Generator<TripPlan, void> {
  const problem = problemFor(offer, request);
  const proposed: TripPlan[] = [];
  const planWith = (choices: TripChoices): TripPlan | null => {
    const trip = bestTrip({ ...problem, choices });

    return trip && toTripPlan(problem, trip);
  };
  let next = first ?? planWith(problem.choices);

  while (next !== null && isNew(next, proposed)) {
    proposed.push(next);
    yield next;
    next = proposed.length < PROPOSALS ? planWith(unlikeTrips(problem.choices, proposed)) : null;
  }
}

/**
 * Tells whether a trip has enough that the ones before did not have. The places where they eat are counted by
 * themselves too: with little money they could all be the same, and only the museum would change.
 */
function isNew(plan: TripPlan, proposed: readonly TripPlan[]): boolean {
  const before = new Set(proposed.flatMap(placesIn));
  const stops = plan.days.flatMap(day => day.stops);
  const tables = stops.filter(({ part }) => MEALS.includes(part)).map(({ place }) => place.id);

  return [placesIn(plan), tables].every(ids => ids.filter(id => !before.has(id)).length >= ids.length * NEW_ENOUGH);
}
