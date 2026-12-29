import { lettersOf } from 'core';
import { MENTION, NAMES } from '../constants/guides.ts';
import type { Article } from '../models/article.model.ts';
import type { FoundName, FoundNames } from '../models/found-name.model.ts';
import type { MapPlace } from '../models/map-place.model.ts';
import type { Mention } from '../models/mention.model.ts';
import type { WrittenNames } from '../models/written-name.model.ts';
import { findNames } from './find-names.helper.ts';

/**
 * Finds the places that some pages name, and takes the words around each name.
 *
 * @param articles what was read.
 * @param names how the places of the city can be written.
 * @param map the same places, as the map has them.
 */
export function findMentions(
  articles: readonly Article[],
  names: WrittenNames,
  map: ReadonlyMap<string, MapPlace>,
): readonly Mention[] {
  const pages = articles.map(article => ({ article, found: findNames(article.text, names) }));
  const all = pages.flatMap(({ found }) => found);
  const [words, others] = [commonWords(all), otherThings(all)];

  return pages.flatMap(({ article: { text, ...article }, found }) => {
    const title = ` ${lettersOf(article.title)} `;
    const written = found.filter(({ isCapital }) => isCapital);
    const inFull = new Set(written.flatMap(({ name }) => name.places));
    const places = new Map<string, FoundNames>();

    for (const one of written) {
      const all = [...one.name.places, ...one.name.longer];
      const isDoubtful = one.name.words.length === 1 || names.streets.has(nameOf(one)) || words.has(nameOf(one));
      const near = isDoubtful || all.length > 1 ? all.filter(id => isStreetNear(text, one, map.get(id))) : [];
      const place = near[0] ?? whichPlace(one, inFull, map);
      const isPlace = !isDoubtful || near.length > 0 || (one.isIntroduced && !others.has(nameOf(one)));

      if (place !== undefined && isPlace) {
        const its = places.get(place);

        places.set(place, its === undefined ? [one] : [...its, one]);
      }
    }

    return Array.from(places, ([place, its]) => ({
      place,
      name: map.get(place)?.tags['name'] ?? '',
      article,
      text: wordsAround(text, its),
      isAbout: its.length > 1 || its.some(one => title.includes(` ${nameOf(one)} `) || beginsLine(text, one)),
    }));
  });
}

function nameOf({ name: { words } }: FoundName): string {
  return words.join(' ');
}

/**
 * Of the places that can be called like that, a page that does not write their streets means the one that has just that
 * name or, after it, the one that it calls elsewhere by its whole name. When there is none nobody can tell, unless they
 * are all called the same.
 */
function whichPlace(
  { name: { places, longer } }: FoundName,
  inFull: ReadonlySet<string>,
  map: ReadonlyMap<string, MapPlace>,
): string | undefined {
  const called = new Set(longer.map(id => lettersOf(map.get(id)?.tags['name'] ?? '')));

  return places[0] ?? longer.find(id => inFull.has(id)) ?? (called.size === 1 ? longer[0] : undefined);
}

/** The places of a list have a line each, often after a number. */
function beginsLine(text: string, { from }: FoundName): boolean {
  return !/\p{Letter}/u.test(text.slice(text.lastIndexOf('\n', from - 1) + 1, from));
}

/** The names that are also words that the pages use, such as "oltre": they are there without capital letters too. */
function commonWords(found: readonly FoundName[]): ReadonlySet<string> {
  const words = [...Map.groupBy(found, nameOf)].filter(([, its]) => {
    return its.filter(({ isCapital }) => !isCapital).length > its.length * NAMES.mostSmall;
  });

  return new Set(words.map(([name]) => name));
}

/** The names of one word that are something else before being a place: in Ravenna Dante is a poet, and then a bar. */
function otherThings(found: readonly FoundName[]): ReadonlySet<string> {
  const names = found.filter(({ isCapital, name }) => isCapital && name.words.length === 1);
  const seldom = [...Map.groupBy(names, nameOf)].filter(([, its]) => {
    return its.filter(({ isIntroduced }) => isIntroduced).length < its.length * NAMES.leastIntroduced;
  });

  return new Set(seldom.map(([name]) => name));
}

/** A page that writes where a place is, beside its name, speaks of that one. */
function isStreetNear(text: string, { from, to }: FoundName, place: MapPlace | undefined): boolean {
  const street = lettersOf(place?.tags['addr:street'] ?? '')
    .split(' ')
    .slice(1)
    .join(' ');
  const around = lettersOf(
    text.slice(Math.max(0, from - MENTION.street), from) + ' ' + text.slice(to, to + MENTION.street),
  );

  return street !== '' && ` ${around} `.includes(` ${street} `);
}

/** Some guides write the name of a place after what they say of it, and others before. */
function wordsAround(text: string, [first, ...others]: FoundNames): string {
  const next = others.find(({ from }) => from > first.to + MENTION.twice.after);

  if (next === undefined) {
    return textBetween(text, first.from - MENTION.once.before, first.to + MENTION.once.after);
  }

  const { after, before } = MENTION.twice;
  const [end, start] = [first.to + after, next.from - before];

  return start <= end
    ? textBetween(text, first.from - before, next.to + after)
    : [textBetween(text, first.from - before, end), textBetween(text, start, next.to + after)].join(MENTION.between);
}

/** It does not begin in the middle of a word. */
function textBetween(text: string, from: number, to: number): string {
  const start = from <= 0 ? 0 : from + text.slice(from).search(/\s/u);

  return text.slice(start, to).trim();
}
