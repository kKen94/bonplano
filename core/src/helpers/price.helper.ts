import { MAX_PRICE_RATIO, MAX_YEARS_BETWEEN_PRICES, MIN_PRICES_TO_COMPARE } from '../constants.ts';
import type { PlaceEvidence } from '../models/place-evidence.model.ts';
import type { ComparedPrice, Price } from '../models/price.model.ts';
import { freshness, yearsBetween } from './evidence.helper.ts';

/**
 * Puts beside every price what the same thing usually costs in the other places.
 *
 * @param places the places to compare, all of the same kind and in the same city.
 * @returns for each place, by its id, the prices that can be compared: an item needs MIN_PRICES_TO_COMPARE other places.
 */
export function comparePrices(places: readonly PlaceEvidence[]): ReadonlyMap<string, readonly ComparedPrice[]> {
  const sellers = new Map<string, Map<string, Price>>();

  for (const { id, prices } of places) {
    for (const price of bestLast(prices)) {
      // The last one stays: the newest or, when a menu has a dish in two sizes, the smallest amount of that day.
      sellers.set(price.item, (sellers.get(price.item) ?? new Map<string, Price>()).set(id, price));
    }
  }

  const compared = new Map<string, ComparedPrice[]>();

  for (const offers of sellers.values()) {
    for (const [id, price] of offers) {
      const usual = usualAmount(id, price, offers);

      if (usual !== null) {
        compared.set(id, [...(compared.get(id) ?? []), { ...price, usual }]);
      }
    }
  }

  return compared;
}

/**
 * Tells how much less than usual a place costs.
 *
 * @param prices its prices, beside the usual ones.
 * @param today the day of the question, as "2026-12-25".
 * @returns what to multiply the score by: more than 1 when the place costs less, 1 when it costs the same or nobody
 *   knows, less than 1 when it costs more. It stays between 1 / MAX_PRICE_RATIO and MAX_PRICE_RATIO.
 */
export function valueForMoney(prices: readonly ComparedPrice[], today: string): number {
  let savings = 0;
  // It starts from 1 and not from 0, so one price alone moves the score by half of what it says: it takes a menu to be sure.
  let evidence = 1;

  for (const price of prices) {
    const weight = freshness(price.date, today);

    savings += weight * Math.log2(priceRatio(price));
    evidence += weight;
  }

  return 2 ** (savings / evidence);
}

function priceRatio({ amount, usual }: ComparedPrice): number {
  // Something free where it is free everywhere is not a bargain, and zero divided by zero is not a number.
  const ratio = amount === usual ? 1 : usual / amount;

  return Math.min(MAX_PRICE_RATIO, Math.max(1 / MAX_PRICE_RATIO, ratio));
}

function usualAmount(id: string, price: Price, offers: ReadonlyMap<string, Price>): number | null {
  const others = [...offers]
    .filter(([otherId, other]) => {
      return otherId !== id && Math.abs(yearsBetween(other.date, price.date)) <= MAX_YEARS_BETWEEN_PRICES;
    })
    .map(([, { amount }]) => amount);

  return others.length < MIN_PRICES_TO_COMPARE ? null : median(others);
}

function median(amounts: readonly number[]): number {
  const sorted = [...amounts].sort((a, b) => a - b);
  const middle = sorted.slice(Math.ceil(sorted.length / 2) - 1, Math.floor(sorted.length / 2) + 1);

  return middle.reduce((sum, amount) => sum + amount, 0) / middle.length;
}

/** A price whose day cannot be read is left out: nothing can be compared with it, and it would hide one that can. */
function bestLast(prices: readonly Price[]): Price[] {
  return prices
    .filter(({ date }) => !Number.isNaN(Date.parse(date)))
    .sort((a, b) => yearsBetween(b.date, a.date) || b.amount - a.amount);
}
