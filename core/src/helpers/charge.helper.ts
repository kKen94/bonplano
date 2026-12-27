import type { Charge } from '../models/charge.model.ts';
import { toCents } from './money.helper.ts';

/**
 * Works out what a charge adds to a bill.
 *
 * @param charge the rule, as the city or the place publishes it.
 * @param bill what everybody pays together, in cents, before any charge.
 * @param people how many they are.
 * @returns the cents to add, for everybody together.
 */
export function chargeCents({ per, rates }: Charge, bill: number, people: number): number {
  const payers = per === 'person' ? people : 1;
  const price = Math.round(bill / payers);
  const rate = rates.find(({ upTo }) => upTo === null || price <= toCents(upTo));

  if (rate === undefined) {
    return 0;
  }

  const each = toCents(rate.fixed) + rate.share * price;

  return Math.round(payers * (rate.atMost === null ? each : Math.min(each, toCents(rate.atMost))));
}
