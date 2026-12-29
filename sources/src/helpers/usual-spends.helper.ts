import { FOOD_AND_DRINKS, MIN_SPENDS_TO_GUESS } from '../constants/places.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { ReadyCity } from '../models/ready-city.model.ts';
import { saidPrice } from './spend.helper.ts';
import { median, toHalves } from './statistics.helper.ts';

/**
 * Tells what one usually spends in some cities, for each thing that one eats or drinks: as much as in the place in the
 * middle of the ones whose price is on a page.
 *
 * @param cities the ones of a country, where the same dish costs about the same.
 * @param today what the prices are brought to.
 * @returns nothing for what too few pages say.
 */
export function usualSpends(cities: readonly ReadyCity[], today: string): NonNullable<CityFacts['usualSpends']> {
  const names = cities.map(({ facts }) => facts.name).join(', ');

  return Object.fromEntries(
    FOOD_AND_DRINKS.flatMap(kind => {
      const known = cities.flatMap(({ evidence, facts }) =>
        evidence.places.flatMap(place => {
          const spend = place.evidence[kind]?.spend;

          return spend === undefined ? [] : [saidPrice(spend, facts, today).amount];
        }),
      );

      return known.length < MIN_SPENDS_TO_GUESS
        ? []
        : [[kind, { amount: toHalves(median(known)), of: `the usual one in ${names}`, date: today }] as const];
    }),
  );
}
