import { lettersOf } from 'core';
import { NAME_TAG } from '../constants/base.ts';
import type { MapPlace } from '../models/map-place.model.ts';

/** The name that a place has on the map. Empty when nobody wrote it. */
export function nameOf({ tags }: Pick<MapPlace, 'tags'>): string {
  return tags[NAME_TAG] ?? '';
}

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
