import { LEAST_KEPT } from '../constants/reading.ts';
import type { CityList } from '../models/city-list.model.ts';

/**
 * Looks for what a city has lost from one time to the next: a source that breaks often answers, but with almost nothing.
 *
 * @param before the lists of a file as it was.
 * @param after the same lists, made again.
 * @returns one line for each that lost too much, empty when none did.
 */
export function checkShrunk(
  before: Readonly<Record<string, CityList | undefined>>,
  after: Readonly<Record<string, CityList>>,
): readonly string[] {
  return Object.entries(after)
    .map(([name, things]) => ({ name, now: things.length, then: before[name]?.length ?? 0 }))
    .filter(({ now, then }) => now < then * LEAST_KEPT)
    .map(({ name, now, then }) => `${name}: ${now} instead of ${then}`);
}
