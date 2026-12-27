import { BIGGER_BUDGET } from '../constants.ts';
import type { BiggerBudget } from '../models/suggestion.model.ts';
import type { TripOffer } from '../models/trip-offer.model.ts';
import type { TripPlan } from '../models/trip-plan.model.ts';
import type { TripDay, TripRequest } from '../models/trip-request.model.ts';
import { fromCents, toCents } from './money.helper.ts';
import { choicesFor } from './trip-choices.helper.ts';
import { toTripPlan } from './trip-plan.helper.ts';
import { problemFor, problemOf, tripTermsOf } from './trip-problem.helper.ts';
import { bestTrip, cheapestTrip } from './trip-search.helper.ts';

/**
 * Tells how much more it would take for a trip that goes without nothing: every part they asked for is there, every
 * dinner is at a table, and it is all on one level. What not even money can buy there does not count.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for.
 * @param best the best trip for their budget, or null when there is none.
 * @returns the smallest budget that gives such a trip, with the trip, when it is at most BIGGER_BUDGET.most per cent
 *   above theirs. Null when the trip they have goes without nothing already, or when more money does not help.
 */
export function suggestBiggerTripBudget(
  offer: TripOffer,
  request: TripRequest,
  best: TripPlan | null,
): BiggerBudget<TripPlan> | null {
  const choices = choicesFor(offer, request);
  const planWith = (budget: number): TripPlan | null => {
    const problem = problemOf(choices, tripTermsOf(offer, { ...request, budget }));
    const trip = bestTrip(problem);

    return trip && toTripPlan(problem, trip);
  };
  const least = lacksOf(planWith(Number.POSITIVE_INFINITY));
  const isComplete = (plan: TripPlan | null): boolean => plan !== null && plan.balanced && lacksOf(plan) <= least;
  const budgetWith = (more: number): number => Math.floor((request.budget * (100 + more)) / 100);

  // When not even the most helps, there is no need to try all the others.
  if (isComplete(best) || !isComplete(planWith(budgetWith(BIGGER_BUDGET.most)))) {
    return null;
  }

  for (let more: number = BIGGER_BUDGET.step; more <= BIGGER_BUDGET.most; more += BIGGER_BUDGET.step) {
    const plan = planWith(budgetWith(more));

    if (plan !== null && isComplete(plan) && plan.total > request.budget) {
      return { budget: Math.ceil(plan.total), plan };
    }
  }

  return null;
}

/** How many things a trip goes without: the parts that are free, and the dinners that are street food. */
function lacksOf(plan: TripPlan | null): number {
  return (plan?.days ?? []).reduce(
    (sum, { missing, stops }) =>
      sum +
      missing.length +
      stops.filter(({ place }) => place.type === 'dinner' && place.kind === 'street-food').length,
    0,
  );
}

/**
 * Tells the least that the trip somebody asks for costs, when their budget is too small.
 *
 * @returns a whole number of the currency's units, or null when there is nothing for them there, at any price.
 */
export function smallestTripBudget(offer: TripOffer, request: TripRequest): number | null {
  const cents = leastCents(offer, request);

  return cents === null ? null : Math.ceil(fromCents(cents));
}

/**
 * Tells how many nights fit in a budget that is too small for the whole trip.
 *
 * @returns the most nights they can stay from the day they arrive, with all their meals: they do on the last day what
 *   they wanted to do on the day they leave. None when not even one fits.
 */
export function nightsThatFit(offer: TripOffer, request: TripRequest): number {
  const { budget, days } = request;
  const leaving = days.at(-1) as TripDay;

  for (let nights = days.length - 2; nights > 0; nights--) {
    const { date } = days[nights] as TripDay;
    const cents = leastCents(offer, { ...request, days: [...days.slice(0, nights), { ...leaving, date }] });

    if (cents !== null && cents <= toCents(budget)) {
      return nights;
    }
  }

  return 0;
}

function leastCents(offer: TripOffer, request: TripRequest): number | null {
  // Without a limit, so that how the money is shared out does not matter.
  return cheapestTrip(problemFor(offer, { ...request, budget: Number.POSITIVE_INFINITY }))?.cents ?? null;
}
