import { SWAPS } from '../constants.ts';
import type { DayChoice } from '../models/trip-choices.model.ts';
import type { TripDraft } from '../models/trip-draft.model.ts';
import type { TripOffer } from '../models/trip-offer.model.ts';
import type { TripPlan } from '../models/trip-plan.model.ts';
import type { TripProblem } from '../models/trip-problem.model.ts';
import type { TripRequest } from '../models/trip-request.model.ts';
import { isDone, seenIn } from './repeats.helper.ts';
import { settleTrip } from './settle-trip.helper.ts';
import { layTrip } from './trip-draw.helper.ts';
import { toTripPlan } from './trip-plan.helper.ts';

/**
 * Finds what could take the place of a stop that somebody does not like, or that they found closed.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for, with the budget of the trip they are looking at.
 * @param plan that trip.
 * @param date the day of the stop, as "2026-12-27": the same place stays where it is on the other days.
 * @param placeId the place to change.
 * @returns up to SWAPS trips within the budget, the best first: every other place in them is as it was. A place of
 *   another day is there only when there is no other.
 */
export function swapStop(
  offer: TripOffer,
  request: TripRequest,
  plan: TripPlan,
  date: string,
  placeId: string,
): TripPlan[] {
  const { problem, stay, stops } = settleTrip(offer, request, plan);
  const index = plan.days.findIndex(day => day.date === date);
  const now = stops[index] ?? [];
  const old = now.find(({ place }) => place.id === placeId);
  const seen = seenIn(stops.flat().filter(choice => choice !== old));
  const standIns = (problem.choices.days[index]?.parts.find(({ part }) => part === old?.part)?.choices ?? [])
    .filter(({ place }) => place.id !== placeId && !request.without.includes(place.id))
    .filter(choice => !isDone(choice, seen));
  const tripWith = (standIn: DayChoice): TripDraft | null => {
    const next = now.map(choice => (choice === old ? standIn : choice));

    // Of a concert and a drink, the one that was second can come first now.
    return bestOf([...new Set([next, turned(next)])].map(day => layTrip(problem, stay, stops.with(index, day))));
  };
  const others = ranked(problem, standIns.filter(({ place }) => !seen.places.has(place.id)).map(tripWith));

  return others.length > 0 ? others : ranked(problem, standIns.map(tripWith));
}

/**
 * Finds where else somebody could sleep, on the same trip.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for, with the budget of the trip they are looking at.
 * @param plan that trip.
 * @returns up to SWAPS trips within the budget, the best first: every other place in them is as it was.
 */
export function swapStay(offer: TripOffer, request: TripRequest, plan: TripPlan): TripPlan[] {
  const { problem, stops } = settleTrip(offer, request, plan);

  return ranked(
    problem,
    problem.choices.stays
      .filter(({ stay }) => stay.id !== plan.stay?.id && !request.without.includes(stay.id))
      .map(stay => layTrip(problem, stay, stops)),
  );
}

/** The same stops, with the two of the evening the other way round. */
function turned(stops: readonly DayChoice[]): readonly DayChoice[] {
  const [first, second] = stops.slice(-2);

  return first?.part === 'evening' && second ? [...stops.slice(0, -2), second, first] : stops;
}

function bestOf(trips: readonly (TripDraft | null)[]): TripDraft | null {
  return trips.reduce((best, trip) => (best === null || (trip !== null && trip.score > best.score) ? trip : best));
}

function ranked(problem: TripProblem, trips: readonly (TripDraft | null)[]): TripPlan[] {
  return trips
    .filter(trip => trip !== null)
    .filter(({ cents }) => cents <= problem.terms.budget)
    .sort((a, b) => b.score - a.score)
    .slice(0, SWAPS)
    .map(trip => toTripPlan(problem, trip));
}
