import { COUNTRY_NEEDS, NAME_LANGUAGES } from '../constants/map.ts';
import type { MapCity } from '../models/map-city.model.ts';
import { readTable } from './map-table.helper.ts';

/**
 * Asks for the cities and the towns of a country. Only what is needed of each comes back, and not all that the
 * map knows of it.
 *
 * @param borders the numbers of the areas of the country: some have more than one.
 */
export function citiesQuery(borders: readonly string[]): string {
  const names = NAME_LANGUAGES.map(language => `"name:${language}"`).join(',');

  return (
    `[out:csv(::type,::id,::lat,::lon,place,population,name,${names},::count;false)]${COUNTRY_NEEDS};` +
    `area(id:${borders.join(',')})->.country;` +
    // With one pattern for both, the server would go through every village.
    '(node(area.country)[place=city];node(area.country)[place=town];);out;out count;'
  );
}

/** Reads the borders of each country, by its code. */
export function readBorders(answer: Buffer): ReadonlyMap<string, readonly string[]> {
  const borders = new Map<string, string[]>();

  for (const [, id = '', code = ''] of readTable(answer).slice(0, -1)) {
    borders.set(code, [...(borders.get(code) ?? []), id]);
  }

  return borders;
}

/** Reads the cities and the towns of a country, without the ones whose name nobody has written. */
export function readCities(answer: Buffer): readonly MapCity[] {
  return readTable(answer)
    .slice(0, -1)
    .map(readCity)
    .filter(({ name }) => name !== '');
}

function readCity(row: readonly string[]): MapCity {
  const [, id = '', latitude, longitude, place, population = '', name = '', ...others] = row;

  return {
    id: `n${id}`,
    position: { latitude: Number(latitude), longitude: Number(longitude) },
    isCity: place === 'city',
    name,
    names: Object.fromEntries(
      NAME_LANGUAGES.flatMap((language, index) => {
        const other = others[index];

        return other === undefined || other === '' ? [] : [[language, other]];
      }),
    ),
    people: readPeople(population),
  };
}

/** Everybody writes a number in their own way, with commas, dots or spaces. What is not a number is left out. */
function readPeople(text: string): number | null {
  const digits = text.replaceAll(/(?<=\d)[ .,'](?=\d{3}(?:\D|$))/g, '');

  return /^\d+$/.test(digits) ? Number(digits) : null;
}
