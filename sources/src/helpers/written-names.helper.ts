import { lettersOf } from 'core';
import { NAMES } from '../constants/guides.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import type { WrittenName, WrittenNames } from '../models/written-name.model.ts';

/**
 * Lists the ways in which somebody can write the names of the places of a city. A page seldom writes "Osteria dalla
 * Zabariona": it says "dalla Zabariona", or "Zabariona".
 *
 * No language is written here: what only says the kind of a place, such as "osteria", is what many names on the map of
 * that city have.
 *
 * @param map the places to look for, each one once.
 * @param city what the city is called: in "Caffè Ravenna" the second word does not tell which place it is.
 */
export function writtenNames(map: ReadonlyMap<string, MapPlace>, city: readonly string[]): WrittenNames {
  const names = Array.from(map, ([id, { tags }]) => namesOf(tags).map(words => ({ id, words }))).flat();
  const usual = new Set([...usualAmong(names.map(({ words }) => [...new Set(words)])), ...city.flatMap(wordsOf)]);
  const usualFirst = usualAmong(names.map(({ words }) => words.slice(0, 1)));
  const streets = [...map.values()].map(({ tags }) => wordsOf(tags['addr:street'] ?? ''));
  const streetKinds = new Set(streets.map(([kind]) => kind));
  const ways = new Set(names.flatMap(({ words }) => waysToWrite(words, usual)));

  return {
    byFirstWord: Map.groupBy(
      withPlaces(ways, names).sort((one, other) => other.words.length - one.words.length),
      ({ words: [first = ''] }) => first,
    ),
    kinds: new Set(
      names
        .map(({ words: [first = ''] }) => first)
        .filter(first => first.length >= NAMES.shortestKind && usualFirst.has(first) && !streetKinds.has(first)),
    ),
    streets: new Set(streets.map(([, ...name]) => name.join(' '))),
  };
}

/** What the map calls a place, in every language, and without what comes after a dash or in brackets. */
function namesOf(tags: MapPlace['tags']): readonly (readonly string[])[] {
  const names = Object.entries(tags)
    .filter(([tag]) => NAMES.tags.test(tag))
    .flatMap(([, value]) => value.split(';'))
    .flatMap(name => [name, name.replace(NAMES.ends, '')]);

  return [...new Set(names.map(lettersOf))].filter(name => name !== '').map(name => name.split(' '));
}

function wordsOf(text: string): readonly string[] {
  return lettersOf(text).split(' ');
}

/** The words that are in many lists, among some lists that have each word once. */
function usualAmong(lists: readonly (readonly string[])[]): ReadonlySet<string> {
  const many = Math.max(NAMES.usual.least, lists.length * NAMES.usual.share);
  const usual = [...Map.groupBy(lists.flat(), word => word)].filter(([, times]) => times.length >= many);

  return new Set(usual.map(([word]) => word));
}

/**
 * Says who can be called in each of these ways. Whoever writes "San Miniato" can mean "Biblioteca di San Miniato", but
 * "Basilica di San Miniato" too, also in a city where few names begin with "basilica".
 */
function withPlaces(
  ways: ReadonlySet<string>,
  names: readonly { readonly id: string; readonly words: readonly string[] }[],
): WrittenName[] {
  const ends = names
    .flatMap(({ id, words }) => {
      return words.map((_, from) => ({ id, end: words.slice(from).join(' '), isWhole: from === 0 }));
    })
    .filter(({ end }) => ways.has(end));

  return Array.from(
    Map.groupBy(ends, ({ end }) => end),
    ([end, its]) => {
      const places = new Set(its.filter(({ isWhole }) => isWhole).map(({ id }) => id));
      const longer = new Set(its.map(({ id }) => id).filter(id => !places.has(id)));

      return { words: end.split(' '), places: [...places], longer: [...longer] };
    },
  );
}

/** The whole name, and what is left of it without the usual words at its beginning, as long as it is still a name. */
function waysToWrite(words: readonly string[], usual: ReadonlySet<string>): readonly string[] {
  const firstOwn = words.findIndex(word => word.length >= NAMES.shortestOwn && !usual.has(word));
  const shorter = Array.from({ length: Math.max(firstOwn, 0) }, (_, index) => words.slice(index + 1));

  return [
    // "Bar" and "Gelateria" are names on the map, and nobody can tell which one a page means.
    ...(words.length > 1 || firstOwn === 0 ? [words] : []),
    ...shorter.filter(([only = '', ...others]) => others.length > 0 || only.length >= NAMES.longWord),
  ].map(way => way.join(' '));
}
