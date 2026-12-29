import { type WorldCity, lettersOf } from 'core';
import { COUNTRIES_QUERY, MAP_SERVER } from '../constants/map.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { MapCity } from '../models/map-city.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { kmBetween } from './distance.helper.ts';
import { isWholeTable } from './map-table.helper.ts';
import { citiesQuery, readBorders, readCities } from './world-rows.helper.ts';

/**
 * Asks OpenStreetMap for the cities and the towns of the world, one country at a time.
 *
 * @param tell whatever writes how far it is: it takes hours.
 */
export async function askWorld(
  { readData }: Pick<Reader, 'readData'>,
  tell: (text: string) => void,
): Promise<ReadonlyMap<string, readonly MapCity[]>> {
  const world = new Map<string, readonly MapCity[]>();
  const ask = (question: string): Promise<Buffer> =>
    readData(MAP_SERVER, { days: DAYS_KEPT.pages, question, isWhole: isWholeTable });
  const countries = readBorders(await ask(COUNTRIES_QUERY));

  for (const [country, borders] of countries) {
    const cities = readCities(await ask(citiesQuery(borders)));

    world.set(country, cities);
    tell(`${country}: ${cities.length} (${world.size} of ${countries.size})\n`);
  }

  return world;
}

/**
 * Lists the cities and the towns of the world, so that whoever looks for one can tell it from the others.
 *
 * @param world the ones of each country. One that is in two of them, such as San Juan in Puerto Rico and in the United
 *   States, is of the one that has fewer.
 */
export function listWorld(world: ReadonlyMap<string, readonly MapCity[]>): readonly WorldCity[] {
  const listed = new Set<string>();

  return [...world]
    .sort(([, one], [, other]) => one.length - other.length)
    .flatMap(([country, cities]) => {
      const its = cities.filter(({ id }) => !listed.has(id));

      its.forEach(({ id }) => listed.add(id));

      return listCountry(country, its);
    });
}

function listCountry(country: string, cities: readonly MapCity[]): readonly WorldCity[] {
  const big = cities.filter(({ isCity }) => isCity);
  const seen = new Set<string>();
  const repeated = new Set<string>();

  for (const { name } of cities) {
    const letters = lettersOf(name);

    (seen.has(letters) ? repeated : seen).add(letters);
  }

  return cities.map(city => {
    const { id, name, people } = city;
    const names = Object.entries(city.names).filter(([, other]) => other !== name);
    const near = repeated.has(lettersOf(name)) ? nearest(city, big) : null;

    return {
      id,
      name,
      ...(names.length === 0 ? {} : { names: Object.fromEntries(names) }),
      country,
      ...(people === null ? {} : { people }),
      ...(near === null ? {} : { near }),
    };
  });
}

/** The name of the city that is nearest to a place. Null when there is none but itself. */
function nearest({ id, position }: MapCity, cities: readonly MapCity[]): string | null {
  const [first] = cities
    .filter(city => city.id !== id)
    .map(({ name, position: there }) => ({ name, km: kmBetween(position, there) }))
    .sort((one, other) => one.km - other.km);

  return first?.name ?? null;
}
