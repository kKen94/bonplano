import { LIKENESS_WEIGHT } from '../constants.ts';
import type { EveningPlan } from '../models/evening-plan.model.ts';
import type { Candidate, EveningPools, NightOut } from '../models/evening-pools.model.ts';
import type { Look } from '../models/look.model.ts';
import type { Dinner } from '../models/place.model.ts';
import { byRank } from './evening-pools.helper.ts';
import { partsOf } from './plan-parts.helper.ts';

/**
 * Prepares the choices for an evening unlike the ones already proposed.
 *
 * @param pools the choices for each part.
 * @param proposed the evenings people have already seen.
 * @returns the same choices without the places already proposed, in a new order: what looks like them goes down. Only
 *   the bed can come back, because a trip across the city to change it is worth it to nobody.
 */
export function unlike(pools: EveningPools, proposed: readonly EveningPlan[]): EveningPools {
  const looks = proposed.map(lookOf);
  const used = new Set(proposed.flatMap(({ stops }) => stops.map(({ place }) => place.id)));
  const isNew = (choice: { readonly id: string } | null): boolean => choice === null || !used.has(choice.id);
  const isBedAll =
    pools.dinners.every(({ choice }) => choice === null) &&
    pools.nightsOut.every(({ choice: { bar, event } }) => bar === null && event === null);
  // When the bed is all there is, the same bed would be the same evening.
  const isNewStay = (id: string | undefined): boolean => !isBedAll || looks.every(({ stayId }) => stayId !== id);
  const lower = <Choice>(alike: (choice: Choice, look: Look) => number) => {
    return ({ choice, cents, quality }: Candidate<Choice>): Candidate<Choice> => ({
      choice,
      cents,
      quality,
      rank: quality - LIKENESS_WEIGHT * looks.reduce((sum, look) => sum + alike(choice, look), 0),
    });
  };

  return {
    stays: pools.stays
      .filter(({ choice }) => isNewStay(choice?.id))
      .map(lower((stay, look) => Number(stay?.id === look.stayId)))
      .sort(byRank),
    dinners: pools.dinners
      .filter(({ choice }) => isNew(choice))
      .map(lower((dinner, look) => Number(styleOf(dinner) === look.dinner)))
      .sort(byRank),
    nightsOut: pools.nightsOut
      .filter(({ choice }) => isNew(choice.event) && isNew(choice.bar))
      .map(lower((nightOut, look) => alikeNights(nightOut, look.nightOut)))
      .sort(byRank),
    usual: pools.usual,
  };
}

function lookOf(plan: EveningPlan): Look {
  const { dinner, event, bar } = partsOf(plan);

  return { stayId: plan.stay?.id, dinner: styleOf(dinner), nightOut: { event, bar } };
}

function styleOf(dinner: Dinner | null): string | null {
  return dinner && `${dinner.kind}/${dinner.cuisine}`;
}

/** One point when both are made of the same things, an event, a drink or both, and one when they share a category. */
function alikeNights(a: NightOut, b: NightOut): number {
  const categories = ({ event, bar }: NightOut): readonly string[] => [
    ...(event?.categories ?? []),
    ...(bar?.categories ?? []),
  ];
  const sameShape = (a.event === null) === (b.event === null) && (a.bar === null) === (b.bar === null);

  return Number(sameShape) + Number(categories(a).some(category => categories(b).includes(category)));
}
