import { SHARE_TOLERANCE, USUAL_SHARES } from '../constants.ts';
import type { MealKind } from '../models/place.model.ts';

const PARTS = ['stay', 'dinner', 'nightOut'] as const;

/** What each part of an evening costs, in cents. Null for a part that is left out. */
export type Spending = Readonly<Record<(typeof PARTS)[number], number | null>>;

/**
 * Tells how far an evening is from being all on one level: nobody books a palace and then has a slice of pizza.
 *
 * @param spent what each part costs.
 * @param dinner the kind of dinner, which decides the usual shares; null when there is none.
 * @param usualNightOut what a night out usually costs there, in cents. One that costs less counts as much as this: a
 *   free concert is not a cheap evening, and beside it a normal dinner would look too dear.
 * @returns how many hundredths of the total go to a part beyond its usual share and SHARE_TOLERANCE: 0 when the evening
 *   is balanced.
 */
export function imbalance(spent: Spending, dinner: MealKind | null, usualNightOut: number): number {
  const usual = USUAL_SHARES[dinner ?? 'restaurant'];
  // Where nothing to do has a price, it is as if it were left out.
  const nightOut = spent.nightOut === null ? null : Math.max(spent.nightOut, usualNightOut) || null;
  const counted = { ...spent, nightOut };
  let [total, shares, beyond] = [0, 0, 0];

  for (const part of PARTS) {
    total += counted[part] ?? 0;
    // The parts that are left out give their share to the others.
    shares += counted[part] === null ? 0 : usual[part];
  }

  for (const part of PARTS) {
    beyond += Math.max(0, Math.round((spent[part] ?? 0) - (usual[part] / shares + SHARE_TOLERANCE) * total));
  }

  return total === 0 ? 0 : (beyond / total) * 100;
}
