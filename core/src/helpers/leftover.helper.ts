import { LEFTOVER_FROM, UNSPENT_TOLERANCE } from '../constants.ts';
import type { Leftover } from '../models/leftover.model.ts';

/**
 * Tells how much of a budget an evening leaves. The app chooses its words by it: with a lot left, it says that hidden
 * gems do not cost more than this, and offers the luxury apart.
 *
 * @returns none when the budget is as good as used.
 */
export function leftover(budget: number, total: number): Leftover {
  const share = (budget - total) / budget;

  if (share <= UNSPENT_TOLERANCE) {
    return 'none';
  }

  if (share < LEFTOVER_FROM.some) {
    return 'little';
  }

  return share < LEFTOVER_FROM.much ? 'some' : 'much';
}
