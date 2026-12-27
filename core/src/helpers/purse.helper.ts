import { UNSPENT_TOLERANCE } from '../constants.ts';
import type { Purse } from '../models/purse.model.ts';

/** What a choice usually costs, in cents, when it is not free: half of them cost less. None when they are all free. */
export function usualCents(choices: readonly { readonly cents: number }[]): number {
  const paid = choices
    .map(({ cents }) => cents)
    .filter(cents => cents > 0)
    .sort((a, b) => a - b);

  return paid[Math.floor(paid.length / 2)] ?? 0;
}

/**
 * Works out what there is to spend on a plan, and what it is worth.
 *
 * @param budget in cents.
 * @param usual what such a plan usually costs there, in cents.
 * @param worthSpending how many times that it is worth spending.
 * @param unspentWeight how many points a hundredth of what it usually costs is worth, when it is left.
 */
export function purseOf(budget: number, usual: number, worthSpending: number, unspentWeight: number): Purse {
  return {
    purse: Math.min(budget, usual * worthSpending),
    // The budget is not in here: if a cent counted less with a larger one, more money would buy a cheaper plan.
    centWorth: (unspentWeight * 100) / Math.max(1, usual),
  };
}

/** How much a plan has to spend, in cents, not to lose points for what it leaves. */
export function enoughOf({ purse }: Purse): number {
  return purse * (1 - UNSPENT_TOLERANCE);
}

/** What a plan loses for what it leaves of the purse, in points. */
export function lossForUnspent(money: Purse, cents: number): number {
  return money.centWorth * Math.max(0, enoughOf(money) - cents);
}
