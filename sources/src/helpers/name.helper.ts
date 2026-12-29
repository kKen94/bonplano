import { lettersOf } from 'core';

/** Tells whether two names are the same, whatever their capitals, accents and punctuation are. */
export function isSameName(one: string, other: string): boolean {
  return lettersOf(one) === lettersOf(other);
}

/** Tells whether one of two names has all the words of the other, as "Casa Carducci" and "Giardino di Casa Carducci". */
export function isPartOfName(one: string, other: string): boolean {
  const words = [one, other].map(name => lettersOf(name).split(' '));
  const [fewer = [], more = []] = words.sort((a, b) => a.length - b.length);

  return fewer.every(word => word !== '' && more.includes(word));
}
