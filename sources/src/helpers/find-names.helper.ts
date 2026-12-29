import { lettersOf } from 'core';
import { NAMES } from '../constants/guides.ts';
import type { FoundName } from '../models/found-name.model.ts';
import type { WrittenNames } from '../models/written-name.model.ts';

/** Finds in a text the names of the map, the longest one where more than one fits. */
export function findNames(text: string, { byFirstWord, kinds }: WrittenNames): readonly FoundName[] {
  const words = Array.from(text.matchAll(/[\p{Letter}\p{Mark}\p{Number}]+/gu), ({ 0: written, index }) => {
    return { written, from: index, to: index + written.length, plain: lettersOf(written) };
  });
  const found: FoundName[] = [];
  let next = 0;

  for (const [at, { from, plain }] of words.entries()) {
    const name = byFirstWord.get(plain)?.find(({ words: its }) => {
      return its.every((word, index) => words[at + index]?.plain === word);
    });

    if (name === undefined || at < next) {
      continue;
    }

    next = at + name.words.length;

    const its = words.slice(at, next);
    const to = Math.max(...its.map(word => word.to));

    found.push({
      name,
      from,
      to,
      isCapital: isName(its.map(({ written }) => written)),
      isIntroduced: kinds.has(words[at - 1]?.plain ?? '') || isAlone(text, from, to),
    });
  }

  return found;
}

/** In "dell'Orsa" and in "Ling's" the longest word has the capital letter. A long name is a name anyway. */
function isName(words: readonly string[]): boolean {
  const length = Math.max(...words.map(word => word.length));
  const which = words.length >= NAMES.manyWords ? words : words.filter(word => word.length === length);

  return which.some(word => /^[\p{Uppercase_Letter}\p{Number}]/u.test(word));
}

/** Tells whether a name has a line of its own, as the places of a list do: "3. Oltre", "Oltre (via Majani 1)". */
function isAlone(text: string, from: number, to: number): boolean {
  const before = text.slice(text.lastIndexOf('\n', from - 1) + 1, from);
  const [after = ''] = text.slice(to).split('\n', 1);

  return !/\p{Letter}/u.test(before) && (after.trim() === '' || /^\s*[-–—:,(|.]/u.test(after));
}
