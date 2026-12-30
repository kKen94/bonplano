import { SWAPS } from '../constants.ts';
import type { EveningOffer } from '../models/evening-offer.model.ts';
import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { EveningPools, NightOut } from '../models/evening-pools.model.ts';
import type { EveningRequest } from '../models/evening-request.model.ts';
import { buildPools, withoutNightOut } from './evening-pools.helper.ts';
import { bestEvening } from './evening-search.helper.ts';
import { termsOf } from './evening-terms.helper.ts';
import { partsOf } from './plan-parts.helper.ts';

/**
 * Finds what could take the place of one that somebody does not like, or that they found closed.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for, with the budget and the time of the evening they are looking at.
 * @param plan that evening.
 * @param placeId the place to change: a stay, a dinner, an event or a bar.
 * @returns up to SWAPS evenings within the budget, the best first: everything else in them is as it was.
 */
export function swapPlace(
  offer: EveningOffer,
  request: EveningRequest,
  plan: EveningPlan,
  placeId: string,
): EveningPlan[] {
  const terms = termsOf(offer, request);
  const { bar, event } = partsOf(plan);
  const pools = buildPools(offer, request);

  // An evening that ends with dinner still does, whatever else changes.
  return variants(placeId, plan, bar === null && event === null ? withoutNightOut(pools) : pools)
    .map(pools => bestEvening(pools, terms))
    .filter(evening => evening !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, SWAPS);
}

/** The same evening once for each place that could stand in, with nothing else to choose. */
function variants(placeId: string, plan: EveningPlan, pools: EveningPools): EveningPools[] {
  const now = partsOf(plan);
  const kept = {
    stays: pools.stays.filter(({ choice }) => choice?.id === plan.stay?.id),
    dinners: pools.dinners.filter(({ choice }) => choice?.id === now.dinner?.id),
    nightsOut: pools.nightsOut.filter(({ choice }) => isSame(choice.event, now.event) && isSame(choice.bar, now.bar)),
    usual: pools.usual,
  };

  if (placeId === plan.stay?.id) {
    return pools.stays.filter(({ choice }) => choice?.id !== placeId).map(stay => ({ ...kept, stays: [stay] }));
  }

  if (placeId === now.dinner?.id) {
    return pools.dinners.filter(({ choice }) => choice?.id !== placeId).map(dinner => ({ ...kept, dinners: [dinner] }));
  }

  return pools.nightsOut
    .filter(({ choice }) => standsIn(choice, now, placeId))
    .map(nightOut => ({ ...kept, nightsOut: [nightOut] }));
}

/** One stop can become an event or a drink; of two, only the one to change does, and it stays what it is. */
function standsIn({ event, bar }: NightOut, now: NightOut, placeId: string): boolean {
  if (event?.id === placeId || bar?.id === placeId) {
    return false;
  }

  if (now.event === null || now.bar === null) {
    return event === null || bar === null;
  }

  return now.event.id === placeId ? event !== null && isSame(bar, now.bar) : bar !== null && isSame(event, now.event);
}

function isSame(a: { readonly id: string } | null, b: { readonly id: string } | null): boolean {
  return a?.id === b?.id;
}
