import { PLAIN_LETTERS } from '../constants.ts';

/**
 * Writes a name in the plainest way, without capitals, accents and punctuation: two ways of writing the same name become
 * one, and whoever types "lodz" finds "Łódź".
 */
export function lettersOf(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replaceAll(/\p{Mark}/gu, '')
    .replaceAll(/\p{Letter}/gu, letter => PLAIN_LETTERS[letter] ?? letter)
    .replaceAll(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim();
}
