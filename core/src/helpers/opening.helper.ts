import { LEAST_CHANCE_OF_BEING_OPEN, OPEN_BEFORE_ANY_HOURS, OPEN_ON_A_HOLIDAY } from '../constants.ts';
import type { DayHours } from '../models/day-hours.model.ts';
import type { TimeSpan } from '../models/time-span.model.ts';

/** Tells whether a place is open for the whole of a visit, and not only when it starts. */
export function isOpenFor(visit: TimeSpan, open: readonly TimeSpan[]): boolean {
  return open.some(({ from, to }) => from <= visit.from && visit.to <= to);
}

/**
 * Tells how likely it is that a place is open when nobody knows its hours: as likely as for the others of its kind.
 *
 * @param visit when somebody would be there.
 * @param places the places of that kind in the city, with their hours or null.
 * @returns a number from 0 to 1: the fewer the known hours are, the closer it is to OPEN_BEFORE_ANY_HOURS.
 */
export function chanceOfBeingOpen(
  visit: TimeSpan,
  places: readonly { readonly open: readonly TimeSpan[] | null }[],
): number {
  const known = places.map(({ open }) => open).filter(open => open !== null);
  const open = known.filter(hours => isOpenFor(visit, hours));

  return (open.length + OPEN_BEFORE_ANY_HOURS.open) / (known.length + OPEN_BEFORE_ANY_HOURS.known);
}

/**
 * Tells whether a place can be proposed, as far as its hours go. When nobody knows them, it is a try: it is worth it only
 * at a time when enough of the others are open. When they are known, whoever makes the plan looks at them.
 */
export function isWorthATry(open: readonly TimeSpan[] | null, chance: number): boolean {
  return open !== null || chance >= LEAST_CHANCE_OF_BEING_OPEN;
}

/**
 * What to expect of a place: one that may turn out to be closed is worth less than one that is surely open.
 *
 * @param chance how likely it is that it is open, on the days that are not holidays, when nobody knows its hours.
 */
export function expectedQuality(
  { maybeClosed, open, quality }: DayHours & { readonly quality: number },
  chance: number,
): number {
  return quality * (open === null ? chance : 1) * (maybeClosed ? OPEN_ON_A_HOLIDAY : 1);
}
