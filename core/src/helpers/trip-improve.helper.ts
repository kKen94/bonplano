import { LEAST_GAIN, OTHER_STAYS_TO_TRY, ROUNDS_OF_IMPROVEMENT } from '../constants.ts';
import type { DayPart } from '../models/day-part.model.ts';
import type { Seen } from '../models/seen.model.ts';
import type { DayChoices } from '../models/trip-choices.model.ts';
import type { DayDraft, TripDraft } from '../models/trip-draft.model.ts';
import type { TripProblem } from '../models/trip-problem.model.ts';
import { enoughOf } from './purse.helper.ts';
import { choicesIn, isDone, seenIn, stillFree } from './repeats.helper.ts';
import { drawDay, layTrip } from './trip-draw.helper.ts';
import { tripOf } from './trip-score.helper.ts';

/**
 * Makes a trip better, as long as it can: with other places, with places of another day, with what the money left buys.
 *
 * @param price what a cent was worth when the trip was put together, in points.
 */
export function improve(problem: TripProblem, start: TripDraft, price: number): TripDraft {
  let trip = withDaysAgain(problem, start, price);

  for (let round = 0; round < ROUNDS_OF_IMPROVEMENT; round++) {
    const before = trip.score;

    for (const [index, { parts }] of problem.choices.days.entries()) {
      for (const { part } of parts) {
        trip = betterOf(problem, trip, withPartAgain(problem, trip, index, part));
      }
    }

    trip = withOtherStays(problem, trip).reduce((best, next) => betterOf(problem, best, next), trip);

    if (trip.score <= before + LEAST_GAIN) {
      break;
    }
  }

  return trip;
}

function betterOf({ terms }: TripProblem, now: TripDraft, next: TripDraft | null): TripDraft {
  return next !== null && next.cents <= terms.budget && next.score > now.score + LEAST_GAIN ? next : now;
}

/** Puts the days together again two at a time: what was best on one day can do even better on another. */
function withDaysAgain(problem: TripProblem, start: TripDraft, price: number): TripDraft {
  const days = [...start.days.keys()];
  let trip = start;

  for (const first of days) {
    for (const second of days) {
      const others = trip.days.filter((_, index) => index !== first && index !== second);
      const next = withDayAgain(problem, trip, first, price, others);

      trip = betterOf(problem, trip, withDayAgain(problem, next, second, price, next.days.toSpliced(second, 1)));
    }
  }

  return trip;
}

/** The same trip with a day put together again, from all the places that some other days do not have. */
function withDayAgain(
  problem: TripProblem,
  trip: TripDraft,
  index: number,
  price: number,
  others: readonly DayDraft[],
): TripDraft {
  const seen = seenIn(choicesIn(others));

  return redrawn(problem, trip, index, price, seen, day => stillFree(day, seen));
}

/** The same trip, with the best there is in a part of a day for the money that is left. */
function withPartAgain(problem: TripProblem, trip: TripDraft, index: number, open: DayPart): TripDraft {
  const seen = seenIn(choicesIn(trip.days.toSpliced(index, 1)));
  const { stops } = trip.days[index] as DayDraft;

  return redrawn(problem, trip, index, priceOfLeft(problem, trip), seen, day => ({
    ...day,
    parts: day.parts.map(part => ({
      ...part,
      choices:
        part.part === open
          ? part.choices.filter(choice => !isDone(choice, seen))
          : stops.map(({ choice }) => choice).filter(choice => choice.part === part.part),
    })),
  }));
}

function redrawn(
  problem: TripProblem,
  trip: TripDraft,
  index: number,
  price: number,
  seen: Seen,
  possible: (day: DayChoices) => DayChoices,
): TripDraft {
  const now = trip.days[index] as DayDraft;
  const day = drawDay(
    problem,
    {
      day: possible(problem.choices.days[index] as DayChoices),
      stay: trip.stay,
      isLast: index === trip.days.length - 1,
    },
    { price, seen, most: problem.terms.budget - trip.cents + now.cents },
  );

  return tripOf(problem, trip.stay, trip.days.with(index, day));
}

/** While there is money to spend, a dearer choice is better than money left. */
function priceOfLeft(problem: TripProblem, { cents }: TripDraft): number {
  return cents < enoughOf(problem) ? -problem.centWorth : 0;
}

/** The same days with the best of the other stays, among the ones that the budget can pay for. */
export function withOtherStays(problem: TripProblem, { cents: total, days, stay: now }: TripDraft): TripDraft[] {
  const { choices, terms } = problem;
  const stops = days.map(day => day.stops.map(({ choice }) => choice));

  return now === null
    ? []
    : choices.stays
        .filter(({ cents, stay }) => stay.id !== now.stay.id && total - now.cents + cents <= terms.budget)
        .sort((a, b) => b.quality - a.quality)
        .slice(0, OTHER_STAYS_TO_TRY)
        // Where they sleep does not change the hours: there is always time for the same stops.
        .map(stay => layTrip(problem, stay, stops) as TripDraft);
}
