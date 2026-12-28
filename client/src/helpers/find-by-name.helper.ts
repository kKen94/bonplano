import { type WorldCity, lettersOf } from 'core';
import { WORLD_LETTERS } from '@/constants/world';
import type { Findable } from '@/models/findable.model';

function compare(one: string, other: string): number {
  return one < other ? -1 : Number(one > other);
}

/** Gets some things ready to be looked for by their name, in alphabetical order. */
export function toFindable<Item extends { readonly name: string }>(items: readonly Item[]): Findable<Item>[] {
  return items
    .map(item => ({ item, letters: lettersOf(item.name) }))
    .sort((one, other) => compare(one.letters, other.letters))
    .map(({ item, letters }) => ({ item, words: letters.split(' ') }));
}

/** Gets some cities ready to be looked for by any of their names: "Lisboa", "Lisbon" and "Lisbona" are the same one. */
export function toFindableCities(cities: readonly WorldCity[]): Findable<WorldCity>[] {
  return cities.flatMap(item =>
    [item.name, ...Object.values(item.names ?? {})].map(name => ({ item, words: lettersOf(name).split(' ') })),
  );
}

/**
 * Finds what somebody is typing the name of. Each word that they typed has to be the beginning of one of its words:
 * "osteria sole" finds "Osteria del Sole". Spaces are not needed: "laquila" finds "L'Aquila".
 *
 * @returns the ones whose name begins in the same way first. None until there is something to look for.
 */
export function findByName<Item>(items: readonly Findable<Item>[], typed: string): Item[] {
  const letters = lettersOf(typed);

  if (letters === '') {
    return [];
  }

  const parts = letters.split(' ');
  const joined = parts.join('');
  const begins = items.filter(({ words }) => words.join('').startsWith(joined));
  const others = items.filter(({ words }) => parts.every(part => words.some(word => word.startsWith(part))));

  return [...new Set([...begins, ...others].map(({ item }) => item))];
}

/** Tells whether somebody has typed too few letters to know which part of the list of the world to look in. */
export function isTooShort(typed: string): boolean {
  return [...lettersOf(typed).replaceAll(' ', '')].length < WORLD_LETTERS;
}

/**
 * Finds the city that somebody is typing the name of, in the part of the list that has it (world-part.helper.ts). With
 * too few letters, only a name that is whole can be found.
 */
export function findCities(cities: readonly Findable<WorldCity>[], typed: string): WorldCity[] {
  const whole = lettersOf(typed);

  return findByName(isTooShort(typed) ? cities.filter(({ words }) => words.join(' ') === whole) : cities, typed);
}
