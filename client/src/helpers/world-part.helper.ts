import { lettersOf } from 'core';
import { WORLD_LETTERS, WORLD_PARTS } from '../constants/world.ts';

/**
 * Tells which file has the cities whose names begin in a way. The site cuts the list of the world with it, and the app
 * looks for a city with it.
 *
 * @param beginning of a name. Only the first letters count.
 */
export function partOf(beginning: string): number {
  return [...lettersOf(beginning).replaceAll(' ', '')]
    .slice(0, WORLD_LETTERS)
    .reduce((sum, letter) => (sum * 31 + Number(letter.codePointAt(0))) % WORLD_PARTS, 0);
}

/** The ways in which somebody can begin to write a name: from its first word, or from another one that is long enough. */
export function beginningsOf(name: string): string[] {
  const words = lettersOf(name).split(' ');

  return [words.join(''), ...words.slice(1).filter(word => [...word].length >= WORLD_LETTERS)];
}
