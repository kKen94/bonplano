import { BAR_MINUTES, REPEATED_WEIGHT, SECOND_STOP_BONUS, WAITING } from '../constants.ts';
import type { DayPart, PartTime } from '../models/day-part.model.ts';
import type { Position } from '../models/position.model.ts';
import type { TimeSpan } from '../models/time-span.model.ts';
import type { DayChoice } from '../models/trip-choices.model.ts';
import type { DayDraft, DraftStop } from '../models/trip-draft.model.ts';
import { legBetween, legFromStay } from './leg.helper.ts';
import { isSamePlace } from './repeats.helper.ts';
import { roundUp, startOf } from './stop-time.helper.ts';

/** How many beginnings of a day are kept while the rest of it is looked for. */
const WIDTH = 8;

/**
 * How many points a place has to gain in another part of the day before the day is put together again without it where
 * it is. With less, the search takes much longer and the trips are hardly better.
 */
const WORTH_ANOTHER_LOOK = 40;

/** A choice, and what it is worth to a search: its points, less what its money could do elsewhere. */
export interface PricedChoice {
  readonly choice: DayChoice;
  readonly worth: number;
}

/** What can fill a part of the day, the best first. */
export interface PricedPart {
  readonly part: DayPart;
  readonly time: PartTime;
  readonly choices: readonly PricedChoice[];
  /** What the day loses when it stays free, in points: nothing, for a part they can do without. */
  readonly lossIfFree: number;
  /** The most it can take, in cents, before the trip is out of balance. */
  readonly limit: number;
}

/** The day to put together. */
export interface DayTask extends TimeSpan {
  readonly parts: readonly PricedPart[];
  /** Where they wake up. Null when they do not sleep there. */
  readonly wakeAt: Position | null;
  /** Where they go back to sleep. Null when they leave, or do not sleep there. */
  readonly sleepAt: Position | null;
  /** What a ride costs to everybody together, in cents. */
  readonly rideCents: number;
  /** What its money could do elsewhere, in points. */
  readonly rideLoss: number;
  /** What every cent beyond the limit of a part loses, in points. */
  readonly lossBeyond: number;
  /** The most that the day can cost, in cents. */
  readonly most: number;
}

/** The beginning of a day, up to one of its stops. */
interface Beginning {
  readonly stop: DraftStop | null;
  readonly previous: Beginning | null;
  /** The earliest the stop could have started. */
  readonly ready: number;
  /** When they are done with it. */
  readonly to: number;
  readonly points: number;
  readonly rides: number;
  readonly cents: number;
  /** The points, less what the money could do elsewhere. */
  readonly worth: number;
}

/**
 * Puts a day together, one part after the other, and keeps only the best beginnings at each step.
 *
 * @param task what there is for each part, and what each choice is worth.
 * @returns the best day it finds. A part stays free when nothing can be reached in time, or when nothing is worth it.
 */
export function bestDay(task: DayTask): DayDraft {
  const first = endOf(task);
  const stops = stopsOf(first);
  const others = stops.filter(stop => doesMoreElsewhere(stop, stops, task)).map(stop => endOf(withoutIt(stop, task)));

  return toDraft(bestEnd([first, ...others]));
}

/**
 * Tells whether a place would do more in another part of the day than where it is: it can be there only once. In a
 * village the only one that is open for dinner, or the only one that is not dear, may be where they have lunch.
 */
function doesMoreElsewhere({ choice }: DraftStop, stops: readonly DraftStop[], { parts }: DayTask): boolean {
  const isIt = (other: DayChoice): boolean => isSamePlace(other.place, choice.place);
  const isThere = (other: DayChoice): boolean => stops.some(stop => stop.choice === other);
  const lost = parts
    .filter(({ part }) => part === choice.part)
    .reduce((sum, here) => sum + worthOf(here, isIt) - worthOf(here, other => !isIt(other)), 0);

  return parts.some(there => worthOf(there, isIt) - worthOf(there, isThere) > lost + WORTH_ANOTHER_LOOK);
}

/** What a part of the day is worth with the best of some of its choices, or without any when it has none of them. */
function worthOf({ choices, lossIfFree }: PricedPart, isOneOfThem: (choice: DayChoice) => boolean): number {
  return choices.find(({ choice }) => isOneOfThem(choice))?.worth ?? -lossIfFree;
}

/** The same day, without a place in the part where it is. */
function withoutIt({ choice }: DraftStop, task: DayTask): DayTask {
  const parts = task.parts.map(part =>
    part.part === choice.part
      ? { ...part, choices: part.choices.filter(other => !isSamePlace(other.choice.place, choice.place)) }
      : part,
  );

  return { ...task, parts };
}

/** The end of the best day it finds, going through its parts once. */
function endOf(task: DayTask): Beginning {
  let beginnings: readonly Beginning[] = [morningOf(task)];

  for (const [index, part] of task.parts.entries()) {
    const most = task.most - leastFor(task.parts.slice(index + 1));

    beginnings = withNext(beginnings, part, { ...task, most });

    // An evening can be an event and a drink, in any order: the second is never needed.
    if (part.part === 'evening') {
      beginnings = withNext(beginnings, { ...part, lossIfFree: 0 }, { ...task, most });
    }
  }

  return bestEnd(beginnings.map(beginning => withWayBack(beginning, task)));
}

/** The one that is worth the most; the first one, among equals. */
function bestEnd(ends: readonly Beginning[]): Beginning {
  return ends.reduce((best, end) => (end.worth > best.worth ? end : best));
}

/**
 * Puts a day together with exactly these stops, in this order.
 *
 * @param task only its times, its two ends and the price of a ride matter.
 * @returns null when there is no time for all of them, or when they make no sense together.
 */
export function dayWith(stops: readonly DayChoice[], task: DayTask): DayDraft | null {
  let beginning: Beginning | null = morningOf(task);

  for (const choice of stops) {
    const part = task.parts.find(other => other.part === choice.part);

    beginning = beginning && part ? follow(beginning, { choice, worth: 0 }, part, task) : null;
  }

  return beginning && toDraft(withWayBack(beginning, task));
}

function morningOf({ from }: DayTask): Beginning {
  return { stop: null, previous: null, ready: from, to: from, points: 0, rides: 0, cents: 0, worth: 0 };
}

/** The least that the parts they need, and are still to come, cost in cents: that money is not there to be spent before. */
function leastFor(parts: readonly PricedPart[]): number {
  return parts
    .filter(({ choices, lossIfFree }) => lossIfFree > 0 && choices.length > 0)
    .reduce(
      (sum, { choices }) =>
        sum + choices.reduce((least, { choice }) => Math.min(least, choice.cents), Number.POSITIVE_INFINITY),
      0,
    );
}

/** Adds a stop to the beginnings of a day, or leaves that part free, and keeps the best of what comes out. */
function withNext(beginnings: readonly Beginning[], part: PricedPart, task: DayTask): readonly Beginning[] {
  const next = beginnings.map(beginning => ({ ...beginning, worth: beginning.worth - part.lossIfFree }));
  // The worth of the ones that are kept so far, from the highest.
  const worths = next.map(({ worth }) => worth);
  const canBeKept = (worth: number): boolean => worth > (worths[WIDTH - 1] ?? Number.NEGATIVE_INFINITY);

  for (const priced of part.choices) {
    for (const [index, beginning] of beginnings.entries()) {
      // Both come in order: from here on, there is nothing better.
      if (!canBeKept(beginning.worth + priced.worth)) {
        if (index === 0) {
          return best(next);
        }

        break;
      }

      const longer = follow(beginning, priced, part, task);

      if (longer !== null && canBeKept(longer.worth)) {
        next.push(longer);
        insert(worths, longer.worth);
      }
    }
  }

  return best(next);
}

function best(beginnings: Beginning[]): readonly Beginning[] {
  return beginnings.sort((a, b) => b.worth - a.worth).slice(0, WIDTH);
}

function insert(descending: number[], value: number): void {
  const index = descending.findIndex(other => other < value);

  descending.splice(index === -1 ? descending.length : index, 0, value);
}

/** Goes to a stop after the beginning of a day. Null when there is no time for it, or when it would make no sense. */
function follow(beginning: Beginning, priced: PricedChoice, part: PricedPart, task: DayTask): Beginning | null {
  const { choice } = priced;
  const { stop } = beginning;
  const before = stop?.choice ?? null;
  const isSecond = before?.part === 'evening';

  if ((isSecond && before.place.type === choice.place.type) || isThereToday(beginning, choice)) {
    return null;
  }

  const { position } = choice.place;
  const leg = before === null ? legFromStay(task.wakeAt, position) : legBetween(before.place.position, position);
  const isNight = choice.part === 'evening' && (isSecond || before?.part === 'dinner');

  // Nobody crosses the city between dinner and a drink.
  if (isNight && leg.ride) {
    return null;
  }

  // They leave the stay early enough to be at the first stop when the day starts.
  const ready = beginning.to + (before === null ? 0 : leg.minutes);
  const from = startOf(choice, isNight ? { ...part.time, usual: ready } : part.time, ready, task.to);

  if (from === null) {
    const earlier =
      stop !== null && isNight && choice.place.type === 'event' && ready > choice.place.time.from
        ? makeRoom(beginning, stop, ready - choice.place.time.from, task)
        : null;

    return earlier && follow(earlier, priced, part, task);
  }

  const waiting = isNight ? WAITING.weight * Math.max(0, from - ready - WAITING.free) : 0;
  const second = isSecond ? choice.base + choice.quality - pointsOfSecond(before.quality, choice.quality) : 0;
  const loss = leg.loss + waiting + second + REPEATED_WEIGHT * timesToday(beginning, choice);
  // The worth of each counts what it takes beyond the limit alone, and not what the two take together.
  const together = isSecond ? task.lossBeyond * beyondTogether(before.cents, choice.cents, part.limit) : 0;
  const cents = beginning.cents + choice.cents + (leg.ride ? task.rideCents : 0);

  if (cents > task.most) {
    return null;
  }

  return {
    cents,
    stop: { choice, from, to: from + choice.minutes },
    previous: beginning,
    ready,
    to: from + choice.minutes,
    points: beginning.points + choice.base + choice.quality - loss,
    rides: beginning.rides + Number(leg.ride),
    worth: beginning.worth + priced.worth - loss - together - (leg.ride ? task.rideLoss : 0),
  };
}

/** How many cents two stops take beyond a limit only because they are together. */
function beyondTogether(first: number, second: number, limit: number): number {
  const beyond = (cents: number): number => Math.max(0, cents - limit);

  return beyond(first + second) - beyond(first) - beyond(second);
}

/** An event and a drink are worth the better of the two, and a little more when the other one is good too. */
function pointsOfSecond(first: number, second: number): number {
  return Math.max(0, second - first) + (SECOND_STOP_BONUS * Math.min(first, second)) / 100;
}

function isThereToday(beginning: Beginning, { place }: DayChoice): boolean {
  return stopsOf(beginning).some(({ choice }) => isSamePlace(choice.place, place));
}

/** How many stops of the same day are of the same style. */
function timesToday(beginning: Beginning, { styles }: DayChoice): number {
  return stopsOf(beginning).filter(({ choice }) => choice.styles.some(style => styles.includes(style))).length;
}

/** Lets somebody catch an event for which they would be late: the drink before it gets shorter, or dinner is earlier. */
function makeRoom(beginning: Beginning, stop: DraftStop, late: number, task: DayTask): Beginning | null {
  const { choice, from, to } = stop;
  const less = roundUp(late);

  if (choice.place.type === 'bar') {
    return to - less - from < BAR_MINUTES.least
      ? null
      : { ...beginning, stop: { ...stop, to: to - less }, to: to - less };
  }

  const time = task.parts.find(({ part }) => part === 'dinner')?.time;
  const sooner =
    time && startOf(choice, { ...time, usual: from - less, latest: from - less }, beginning.ready, task.to);

  if (sooner === undefined || sooner === null) {
    return null;
  }

  const loss = WAITING.weight * (from - sooner);

  return {
    ...beginning,
    stop: { choice, from: sooner, to: sooner + choice.minutes },
    to: sooner + choice.minutes,
    points: beginning.points - loss,
    worth: beginning.worth - loss,
  };
}

function withWayBack(beginning: Beginning, { rideCents, rideLoss, sleepAt }: DayTask): Beginning {
  if (sleepAt === null || beginning.stop === null) {
    return beginning;
  }

  const leg = legFromStay(sleepAt, beginning.stop.choice.place.position);

  return {
    ...beginning,
    points: beginning.points - leg.loss,
    rides: beginning.rides + Number(leg.ride),
    cents: beginning.cents + (leg.ride ? rideCents : 0),
    worth: beginning.worth - leg.loss - (leg.ride ? rideLoss : 0),
  };
}

function toDraft(end: Beginning): DayDraft {
  return { stops: stopsOf(end).reverse(), points: end.points, rides: end.rides, cents: end.cents };
}

/** The stops of a day, from the last to the first. */
function stopsOf(end: Beginning): DraftStop[] {
  const stops: DraftStop[] = [];

  for (let beginning: Beginning | null = end; beginning !== null; beginning = beginning.previous) {
    if (beginning.stop !== null) {
      stops.push(beginning.stop);
    }
  }

  return stops;
}
