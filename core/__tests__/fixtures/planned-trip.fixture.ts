import { layTrip } from '../../src/helpers/trip-draw.helper.ts';
import { toTripPlan } from '../../src/helpers/trip-plan.helper.ts';
import { problemFor } from '../../src/helpers/trip-problem.helper.ts';
import type { TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripPlan } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';

/**
 * The trip with exactly these places, in order, on each day, as the app tells it: they sleep in the first stay of the
 * city, when they do.
 */
export function plannedTrip(offer: TripOffer, request: TripRequest, places: readonly (readonly string[])[]): TripPlan {
  const problem = problemFor(offer, request);
  const stops = problem.choices.days.map(({ parts }, index) =>
    (places[index] ?? []).map(id => {
      const choice = parts.flatMap(({ choices }) => choices).find(({ place }) => place.id === id);

      if (choice === undefined) {
        throw new Error(`There is no ${id} on that day.`);
      }

      return choice;
    }),
  );
  const trip = layTrip(problem, problem.choices.stays[0] ?? null, stops);

  if (trip === null) {
    throw new Error('There is no time for these places.');
  }

  return toTripPlan(problem, trip);
}
