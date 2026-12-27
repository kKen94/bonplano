import { MINUTES_TO_ROUND } from '../constants.ts';
import type { PartTime } from '../models/day-part.model.ts';
import type { DayChoice } from '../models/trip-choices.model.ts';

/** A part of the day that starts at a certain time and at no other, because somebody has said so. */
export function exactly(start: number): PartTime {
  return { earliest: start, usual: start, latest: start };
}

/**
 * Finds when a stop of a day can start.
 *
 * @param choice the place, and how long it takes.
 * @param time when that part of the day starts in the city.
 * @param ready the earliest somebody can be there.
 * @param until when they have to be done.
 * @returns the time nearest to the usual one, or null when there is none. An event starts when it starts; any other
 *   place has to be open for the whole stop, as far as anybody knows.
 */
export function startOf(
  { minutes, place }: DayChoice,
  { earliest, latest, usual }: PartTime,
  ready: number,
  until: number,
): number | null {
  if (place.type === 'event') {
    return ready <= place.time.from && place.time.to <= until ? place.time.from : null;
  }

  let nearest: number | null = null;

  for (const { from, to } of place.open ?? [{ from: ready, to: until }]) {
    const first = Math.max(earliest, roundUp(Math.max(ready, from)));
    const last = Math.min(latest, roundDown(Math.min(until, to) - minutes));
    const start = Math.max(first, Math.min(usual, last));

    if (first <= last && (nearest === null || Math.abs(start - usual) < Math.abs(nearest - usual))) {
      nearest = start;
    }
  }

  return nearest;
}

export function roundUp(minutes: number): number {
  return Math.ceil(minutes / MINUTES_TO_ROUND) * MINUTES_TO_ROUND;
}

function roundDown(minutes: number): number {
  return Math.floor(minutes / MINUTES_TO_ROUND) * MINUTES_TO_ROUND;
}
