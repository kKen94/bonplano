import { lettersOf } from 'core';

/** Tells whether two names are the same, whatever their capitals, accents and punctuation are. */
export function isSameName(one: string, other: string): boolean {
  return lettersOf(one) === lettersOf(other);
}
