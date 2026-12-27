import { NEEDED_POINTS } from '../constants.ts';
import type { DayChoice, DayChoices, StayChoice } from '../models/trip-choices.model.ts';
import type { DayDraft, TripDraft } from '../models/trip-draft.model.ts';
import type { TripProblem } from '../models/trip-problem.model.ts';
import { bestDay, type DayTask, dayWith, type PricedChoice } from './day-search.helper.ts';
import { lossForOneMore, type Seen } from './repeats.helper.ts';
import { lossBeyond, tripOf } from './trip-score.helper.ts';

/** A day of a trip. */
interface DayInTrip {
  /** With only what can be there. */
  readonly day: DayChoices;
  readonly stay: StayChoice | null;
  readonly isLast: boolean;
}

/** What the rest of the trip means for one of its days. */
interface RestOfTrip {
  /** What a cent could do elsewhere, in points: below zero when it is better spent than left. */
  readonly price: number;
  /** What the other days have already. */
  readonly seen: Seen;
  /** The most that the day can cost, in cents. */
  readonly most: number;
}

/** Puts a day of a trip together as well as it can be. */
export function drawDay(problem: TripProblem, at: DayInTrip, { most, price, seen }: RestOfTrip): DayDraft {
  // Nobody goes without a meal to save money, or to keep a balance: it is worth more than any other use of the money.
  const lossIfFree = NEEDED_POINTS * problem.weight + Math.max(0, price) * problem.dearest;

  return bestDay({
    ...taskOf(problem, at),
    parts: at.day.parts.map(({ choices, needed, part, time }) => ({
      part,
      time,
      choices: priced(problem, price, choices, seen),
      lossIfFree: needed ? lossIfFree : 0,
      limit: problem.limits.parts[part],
    })),
    lossBeyond: lossBeyond(problem, 1),
    rideLoss: Math.max(0, price) * problem.rideCents,
    most,
  });
}

/** Puts a day of a trip together with exactly these stops, in this order. Null when there is no time for all of them. */
export function layDay(problem: TripProblem, at: DayInTrip, stops: readonly DayChoice[]): DayDraft | null {
  return dayWith(stops, taskOf(problem, at));
}

/** Puts a trip together with exactly these stops on each day. Null when there is no time for all of them. */
export function layTrip(
  problem: TripProblem,
  stay: StayChoice | null,
  stops: readonly (readonly DayChoice[])[],
): TripDraft | null {
  const { days: all } = problem.choices;
  const days = all.map((day, index) => {
    return layDay(problem, { day, stay, isLast: index === all.length - 1 }, stops[index] ?? []);
  });

  return days.every(day => day !== null) ? tripOf(problem, stay, days) : null;
}

/** A day with nothing to choose from, and money for anything. */
function taskOf({ rideCents }: TripProblem, { day, isLast, stay }: DayInTrip): DayTask {
  const at = stay?.stay.position ?? null;

  return {
    from: day.from,
    to: day.to,
    parts: day.parts.map(({ part, time }) => ({ part, time, choices: [], lossIfFree: 0, limit: 0 })),
    wakeAt: at,
    sleepAt: isLast ? null : at,
    rideCents,
    rideLoss: 0,
    lossBeyond: 0,
    most: Number.POSITIVE_INFINITY,
  };
}

/** Tells what each choice is worth, the best first. */
function priced(problem: TripProblem, price: number, choices: readonly DayChoice[], seen: Seen): PricedChoice[] {
  const {
    choices: { often },
    limits,
  } = problem;

  return choices
    .map(choice => ({
      choice,
      worth:
        choice.base +
        choice.quality -
        price * choice.cents -
        lossBeyond(problem, choice.cents - limits.parts[choice.part]) -
        lossForOneMore(choice, seen, often),
    }))
    .sort((a, b) => b.worth - a.worth);
}
