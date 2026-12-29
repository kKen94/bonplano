import { PRICE_MODEL } from '../constants/beds.ts';
import type { FeaturedPrice, PriceModel } from '../models/price-model.model.ts';
import { median } from './statistics.helper.ts';

/**
 * Finds by how much each feature of a bed multiplies its price: a room for four, a district, the week of a fair.
 *
 * It takes away from the prices what the other features explain, and what is left in the middle is the effect of one:
 * then again, until they agree. Medians, so that a few absurd prices change nothing.
 *
 * @param prices what is asked, and the features of each, always in the same order.
 */
export function fitPriceModel(prices: readonly FeaturedPrice[]): PriceModel {
  const base = median(prices.map(({ price }) => Math.log(price)));
  const count = prices[0]?.features.length ?? 0;
  const effects = Array.from({ length: count }, () => new Map<string, number>());

  for (let round = 0; round < PRICE_MODEL.rounds; round++) {
    for (const [index, effect] of effects.entries()) {
      const left = Map.groupBy(prices, ({ features: { [index]: feature = '' } }) => feature);

      for (const [feature, same] of left) {
        const rest = same.map(({ features, price }) => {
          return Math.log(price) - base - sumOf(effects, features) + (effect.get(feature) ?? 0);
        });

        // What few prices say counts less: one bed alone does not tell what a district costs.
        effect.set(feature, (median(rest) * rest.length) / (rest.length + PRICE_MODEL.doubt));
      }
    }
  }

  return { base, effects };
}

/** What a feature multiplies the price by: 1 when nothing is known of it. */
export function effectOf({ effects }: PriceModel, index: number, feature: string): number {
  return Math.exp(effects[index]?.get(feature) ?? 0);
}

function sumOf(effects: readonly ReadonlyMap<string, number>[], features: readonly string[]): number {
  return features.reduce((sum, feature, index) => sum + (effects[index]?.get(feature) ?? 0), 0);
}
