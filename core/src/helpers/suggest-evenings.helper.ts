import { BIGGER_BUDGET, EARLIER_DINNER, EVENT_WORTH_MOVING_DINNER, POINTS_FOR_AN_EVENT } from '../constants.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { EveningPools } from '../models/evening-pools.model.ts';
import type { EveningTerms } from '../models/evening-problem.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import type { CityEvent } from '../models/place.model.ts';
import type { BiggerBudget, EarlierDinner } from '../models/suggestion.model.ts';
import { choicesLeft } from './evening-choices.helper.ts';
import { buildPools } from './evening-pools.helper.ts';
import { bestEvening, leastCents } from './evening-search.helper.ts';
import { termsOf } from './evening-terms.helper.ts';
import { fromCents } from './money.helper.ts';

/**
 * Tells how much more it would take for an evening all on one level.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for.
 * @param best the best evening for their budget, or null when there is none.
 * @returns the smallest budget that gives a balanced evening, with that evening, when it is at most BIGGER_BUDGET.most
 *   per cent above theirs. Null when the evening they have is balanced already, or when more money does not help.
 */
export function suggestBiggerBudget(
  offer: EveningOffer,
  request: EveningRequest,
  best: EveningPlan | null,
): BiggerBudget<EveningPlan> | null {
  if (best?.balanced) {
    return null;
  }

  const pools = choicesLeft(offer, request);

  for (let more: number = BIGGER_BUDGET.step; more <= BIGGER_BUDGET.most; more += BIGGER_BUDGET.step) {
    const budget = Math.floor((request.budget * (100 + more)) / 100);
    const plan = bestEvening(pools, termsOf(offer, { ...request, budget }));

    if (plan?.balanced && plan.total > request.budget) {
      return { budget: Math.ceil(plan.total), plan };
    }
  }

  return null;
}

/**
 * Looks for an event that somebody would like and that they miss only because of when they have dinner.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for.
 * @param best the best evening for them, as it is.
 * @returns the best evening with such an event, and when dinner would start: at most an hour earlier, and never before
 *   the city has dinner. Null when there is none, or when the evening would get worse for it.
 */
export function suggestEarlierDinner(
  offer: EveningOffer,
  request: EveningRequest,
  best: EveningPlan,
): EarlierDinner<EveningPlan> | null {
  if (!request.parts.includes('dinner')) {
    return null;
  }

  const toBeat = best.score - POINTS_FOR_AN_EVENT;
  const pools = buildPools(offer, request);
  // What things usually cost there is the same whenever they have dinner, or the scores could not be compared.
  const { usual } = pools;
  const earlier = EARLIER_DINNER.map(minutes => ({ ...request, start: request.start - minutes }))
    .filter(({ start }) => start >= offer.earliestDinner)
    .map(sooner => ({ pools: { ...buildPools(offer, sooner), usual }, terms: termsOf(offer, sooner) }));

  return (
    missedEvents(request, pools, termsOf(offer, request))
      .map(event => soonestDinnerFor(event, earlier, toBeat))
      .filter(found => found !== null)
      .sort((a, b) => b.plan.score - a.plan.score)
      .at(0) ?? null
  );
}

/**
 * Tells the least that the evening somebody asks for costs, when their budget is too small.
 *
 * @returns a whole number of the currency's units, or null when nothing fits in time, at any price.
 */
export function smallestBudget(offer: EveningOffer, request: EveningRequest): number | null {
  const cents = leastCents(choicesLeft(offer, request), termsOf(offer, request));

  return cents === null ? null : Math.ceil(fromCents(cents));
}

/** The events somebody would like, that do not fit in the evening because of its times. */
function missedEvents({ eventCategories }: EveningRequest, pools: EveningPools, terms: EveningTerms): CityEvent[] {
  const events = pools.nightsOut.flatMap(({ choice: { event, bar } }) =>
    event !== null && bar === null ? [event] : [],
  );

  return events
    .filter(({ quality }) => eventCategories.length > 0 || quality >= EVENT_WORTH_MOVING_DINNER)
    .filter(event => (leastCents(withEvent(pools, event), terms) ?? Number.POSITIVE_INFINITY) > terms.budget);
}

/** Moves dinner as little as it takes to catch an event with an evening that is good enough. */
function soonestDinnerFor(
  event: CityEvent,
  earlier: readonly { readonly pools: EveningPools; readonly terms: EveningTerms }[],
  toBeat: number,
): EarlierDinner<EveningPlan> | null {
  for (const { pools, terms } of earlier) {
    const plan = bestEvening(withEvent(pools, event), terms, toBeat);

    if (plan !== null) {
      return { event, start: terms.start, plan };
    }
  }

  return null;
}

function withEvent(pools: EveningPools, event: CityEvent): EveningPools {
  return { ...pools, nightsOut: pools.nightsOut.filter(({ choice }) => choice.event?.id === event.id) };
}
