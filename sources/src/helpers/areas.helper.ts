import type { Area } from '../models/surroundings.model.ts';

/**
 * Finds which time it is in a city, as "Europe/Rome". The map says it of every country, or of its parts when they have
 * more than one.
 *
 * @param areas what the city is in, the smallest first.
 */
export function timeZoneIn(areas: readonly Area[]): string {
  const [timeZone] = areas.flatMap(area => area.timeZone ?? []);

  if (timeZone === undefined) {
    throw new Error('The map does not say which time it is there.');
  }

  return timeZone;
}

/**
 * Finds what people speak in a city. Where they speak more than one language the map writes them all, and none of them is
 * the one: then it is the one that most speak in the country.
 *
 * @param country its code: "IT".
 */
export function languageIn(areas: readonly Area[], country: string): string {
  const written = areas.flatMap(({ language }) => language ?? []).find(language => /^[a-z]{2,3}$/.test(language));

  return written ?? new Intl.Locale(`und-${country}`).maximize().language;
}
