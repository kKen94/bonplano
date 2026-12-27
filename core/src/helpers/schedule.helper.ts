import { BAR_MINUTES, DINNER_MINUTES, MAX_MINUTES_ON_FOOT, WAITING } from '../constants.ts';
import type { Bar, Dinner } from '../models/evening-place.model.ts';
import type { EveningStop } from '../models/evening-plan.model.ts';
import type { NightOut } from '../models/evening-pools.model.ts';
import type { TimeSpan } from '../models/time-span.model.ts';
import { kilometresOnFoot, minutesOnFoot } from './distance.helper.ts';
import { isOpenFor } from './opening.helper.ts';

/** A place, and when to be there. */
export interface TimedStop extends TimeSpan {
  readonly place: EveningStop;
}

/**
 * Puts dinner, an event and a drink one after the other.
 *
 * @param dinner starts when the evening does. Whoever calls has already checked that it is open.
 * @param nightOut the event happens at its own time, before dinner or after it. The drink goes where it leaves the
 *   shortest waits: between the two when there is time, otherwise at the end.
 * @param start when dinner starts, or the evening when there is no dinner, in minutes after midnight.
 * @returns the stops in order, or null when they do not fit: they overlap, they are too far from one another, or the
 *   place for the drink is closed.
 */
export function schedule(dinner: Dinner | null, { event, bar }: NightOut, start: number): readonly TimedStop[] | null {
  const end = dinner === null ? start : start + DINNER_MINUTES[dinner.kind];
  const stops: TimedStop[] = dinner === null ? [] : [{ place: dinner, from: start, to: end }];

  if (event !== null) {
    const isBefore = dinner !== null && event.time.to <= start;

    // Only an event can come before dinner, and without a dinner nothing starts before the evening does.
    if (!isBefore && event.time.from < end) {
      return null;
    }

    stops.splice(isBefore ? 0 : stops.length, 0, { place: event, ...event.time });
  }

  if (bar !== null) {
    return withBar(stops, bar, start);
  }

  return isFeasible(stops) ? stops : null;
}

/** How long somebody waits between the stops, in minutes, beyond the waits that nobody minds. */
export function minutesOfWaiting(stops: readonly TimedStop[]): number {
  return stops.reduce((sum, stop, index) => {
    const previous = stops[index - 1];

    return previous === undefined
      ? sum
      : sum + Math.max(0, stop.from - previous.to - minutesBetween(previous.place, stop.place) - WAITING.free);
  }, 0);
}

function withBar(stops: readonly TimedStop[], bar: Bar, start: number): readonly TimedStop[] | null {
  let best: readonly TimedStop[] | null = null;
  let shortest = Number.POSITIVE_INFINITY;

  for (let index = 0; index <= stops.length; index++) {
    const drink = drinkBetween(stops[index - 1], stops[index], bar, start);
    const evening = drink && [...stops.slice(0, index), drink, ...stops.slice(index)];

    if (evening !== null && isFeasible(evening)) {
      const waiting = minutesOfWaiting(evening);

      if (waiting <= shortest) {
        best = evening;
        shortest = waiting;
      }
    }
  }

  return best;
}

/** The time for a drink after a stop and before another one, or null when there is not enough or the place is closed. */
function drinkBetween(
  previous: TimedStop | undefined,
  next: TimedStop | undefined,
  bar: Bar,
  start: number,
): TimedStop | null {
  const until = next === undefined ? null : next.from - minutesBetween(bar, next.place);
  const from =
    previous === undefined
      ? // Nothing comes before it, so it can wait for what comes next instead of leaving a hole in between.
        Math.max(start, (until ?? start) - BAR_MINUTES.most)
      : previous.to + minutesBetween(previous.place, bar);
  const to = Math.min(until ?? Number.POSITIVE_INFINITY, from + BAR_MINUTES.most);
  const isLongEnough = to - from >= BAR_MINUTES.least;

  return isLongEnough && (bar.open === null || isOpenFor({ from, to }, bar.open)) ? { place: bar, from, to } : null;
}

/** Whether there is time to go from each stop to the next, and none is too far from the one before. */
function isFeasible(stops: readonly TimedStop[]): boolean {
  return stops.every((stop, index) => {
    const previous = stops[index - 1];
    const minutes = previous === undefined ? 0 : minutesBetween(previous.place, stop.place);

    return minutes <= MAX_MINUTES_ON_FOOT && (previous?.to ?? 0) + minutes <= stop.from;
  });
}

function minutesBetween(from: EveningStop, to: EveningStop): number {
  return minutesOnFoot(kilometresOnFoot(from.position, to.position));
}
