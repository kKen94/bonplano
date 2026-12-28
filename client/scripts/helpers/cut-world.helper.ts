import type { WorldCity } from 'core';
import { WORLD_PARTS } from '../../src/constants/world.ts';
import { beginningsOf, partOf } from '../../src/helpers/world-part.helper.ts';
import type { WorldPart } from '../../src/models/world.model.ts';

/** Every file that has a city: one for each way in which somebody can begin to write one of its names. */
function partsOf({ name, names }: WorldCity): Set<number> {
  return new Set([name, ...Object.values(names ?? {})].flatMap(beginningsOf).map(partOf));
}

/**
 * Cuts the list of the cities of the world in files that a phone downloads in a moment: whoever looks for a city needs
 * only the ones whose names begin with the letters that they typed.
 *
 * @param cities the whole list.
 * @param languages the ones that the app speaks: each file has the names of its countries in all of them.
 */
export function cutWorld(cities: readonly WorldCity[], languages: readonly string[]): WorldPart[] {
  const parts = Array.from({ length: WORLD_PARTS }, (): WorldCity[] => []);
  const countryNames = languages.map(
    language => [language, new Intl.DisplayNames(language, { type: 'region' })] as const,
  );

  [...cities]
    .sort((one, other) => (other.people ?? 0) - (one.people ?? 0))
    .forEach(city => {
      partsOf(city).forEach(part => {
        parts[part]?.push(city);
      });
    });

  return parts.map(some => ({
    countries: Object.fromEntries(
      [...new Set(some.map(({ country }) => country))].map(country => [
        country,
        Object.fromEntries(countryNames.map(([language, names]) => [language, names.of(country) ?? country])),
      ]),
    ),
    cities: some,
  }));
}
