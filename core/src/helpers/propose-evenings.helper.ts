import { PROPOSALS } from '../constants.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import { choicesLeft } from './evening-choices.helper.ts';
import { bestEvening } from './evening-search.helper.ts';
import { termsOf } from './evening-terms.helper.ts';

/**
 * Proposes the evenings one at a time, so the first one can be shown while the others are still to be found.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for.
 * @param first an evening to start from, such as one that the app has suggested. Without it, the best one is the first.
 * @returns up to PROPOSALS evenings, each as good as possible and unlike the ones before it. None when nothing fits.
 */
export function* proposeEvenings(
  offer: EveningOffer,
  request: EveningRequest,
  first: EveningPlan | null = null,
): Generator<EveningPlan, void> {
  const terms = termsOf(offer, request);
  const proposed: EveningPlan[] = [];
  let next = first ?? bestEvening(choicesLeft(offer, request, proposed), terms);

  while (next !== null) {
    proposed.push(next);
    yield next;
    next = proposed.length < PROPOSALS ? bestEvening(choicesLeft(offer, request, proposed), terms) : null;
  }
}
