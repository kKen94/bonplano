import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { EveningPools } from '../models/evening-pools.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import { buildPools, withoutNightOut } from './evening-pools.helper.ts';
import { leastCents } from './evening-search.helper.ts';
import { termsOf } from './evening-terms.helper.ts';
import { unlike } from './unlike.helper.ts';

/**
 * Collects what the next evening can be made of.
 *
 * Where nothing to do besides dinner fits, it is a dinner and a bed: a small town has an evening too. It is never to
 * save money, nor because there is nothing of what they like: then it is up to them to change the question.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for.
 * @param proposed the evenings that they have already seen.
 */
export function choicesLeft(
  offer: EveningOffer,
  request: EveningRequest,
  proposed: readonly EveningPlan[] = [],
): EveningPools {
  const pools = buildPools(offer, request);
  const isAllTheyWant = request.parts.every(part => part === 'night-out');

  return unlike(isAllTheyWant || isAnythingOn(offer, request, proposed) ? pools : withoutNightOut(pools), proposed);
}

/** Tells whether they could still go out, if they liked everything and money were no object. */
function isAnythingOn(offer: EveningOffer, request: EveningRequest, proposed: readonly EveningPlan[]): boolean {
  const anything = { ...request, barCategories: [], eventCategories: [] };

  return leastCents(unlike(buildPools(offer, anything), proposed), termsOf(offer, anything)) !== null;
}
