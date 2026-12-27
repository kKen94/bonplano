import { OPEN_BEFORE_ANY_HOURS } from '../constants.ts';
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

/** What to expect of a place: one that may turn out to be closed is worth less than one that is surely open. */
export function expectedQuality(
  { open, quality }: { readonly open: readonly TimeSpan[] | null; readonly quality: number },
  chance: number,
): number {
  return open === null ? quality * chance : quality;
}
