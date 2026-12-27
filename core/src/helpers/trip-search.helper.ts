import { UNSPENT_TOLERANCE } from '../constants.ts';
import type { StayChoice } from '../models/trip-choices.model.ts';
import type { DayDraft, TripDraft } from '../models/trip-draft.model.ts';
import type { TripProblem } from '../models/trip-problem.model.ts';
import { legFromStay } from './leg.helper.ts';
import { choicesIn, seenIn, stillFree } from './repeats.helper.ts';
import { drawDay, layTrip } from './trip-draw.helper.ts';
import { improve, withOtherStays } from './trip-improve.helper.ts';
import { lossBeyond, tripOf } from './trip-score.helper.ts';

/** How many times the price of money is halved between one that is too low and one that is high enough. */
const HALVINGS = 5;

/** How many times the price of money goes up, four times each, before only the cheapest trip is left to try. */
const RISES = 5;

/** The price of money at which nothing but saving matters, in times what a cent is worth. */
const SAVING_ONLY = 1e6;

/**
 * Finds a trip as good as possible within the budget.
 *
 * A cent has to be worth the same on every day and for the stay, or moving it would make the trip better. So the
 * search is for that price: when the trip costs too much it goes up, and when there is money left it goes down.
 *
 * @returns null when there is nothing for them there, or when not even the cheapest trip fits.
 */
export function bestTrip(problem: TripProblem): TripDraft | null {
  const { budget } = problem.terms;
  const { centWorth, purse } = problem;
  const target = purse * (1 - UNSPENT_TOLERANCE);
  const cheapest = cheapestTrip(problem);

  if (cheapest === null || cheapest.cents > budget) {
    return null;
  }

  let best = cheapest;
  let at = SAVING_ONLY * centWorth;
  const tryWith = (price: number): number => {
    const trip = draw(problem, price, bestStay(problem, price));

    // Before the days become dearer to spend what is left, or cheaper to save, another stay may be enough.
    for (const next of [trip, ...withOtherStays(problem, trip)]) {
      if (next.cents <= budget && next.score > best.score) {
        best = next;
        at = price;
      }
    }

    return trip.cents;
  };
  const free = tryWith(0);

  if (free > budget) {
    let [low, high] = [0, centWorth];

    for (let times = 0; times < RISES && tryWith(high) > budget; times++) {
      [low, high] = [high, 4 * high];
    }

    halve(low, high, price => tryWith(price) > budget);
  } else if (free < target && tryWith(-centWorth) > target) {
    halve(-centWorth, 0, price => tryWith(price) > target);
  }

  const found = improve(problem, best, at);

  // With little money everything can look too dear for its part of the day, and still be better than nothing.
  return isEmpty(found)
    ? firstBy(
        loneStops(problem).filter(({ cents }) => cents <= budget),
        ({ score }) => score,
      )
    : found;
}

function halve(low: number, high: number, isTooLow: (price: number) => boolean): void {
  let [from, to] = [low, high];

  for (let times = 0; times < HALVINGS; times++) {
    const middle = (from + to) / 2;

    if (isTooLow(middle)) {
      from = middle;
    } else {
      to = middle;
    }
  }
}

/**
 * Finds the trip that costs the least, with all the meals there can be.
 *
 * @returns null when there is nothing for them there, or when they need a stay and there is none.
 */
export function cheapestTrip(problem: TripProblem): TripDraft | null {
  const { centWorth, choices } = problem;
  const drawWith = (stay: StayChoice | null): TripDraft => draw(problem, SAVING_ONLY * centWorth, stay);
  const days = drawWith(null);

  if (choices.nights === 0) {
    return isEmpty(days) ? firstBy(loneStops(problem), ({ cents }) => -cents) : days;
  }

  let least: TripDraft | null = null;

  for (const stay of [...choices.stays].sort((a, b) => a.cents - b.cents)) {
    // The days never cost less than without the rides from a stay: from here on, there is nothing cheaper.
    if (least !== null && stay.cents + days.cents >= least.cents) {
      break;
    }

    const trip = drawWith(stay);

    least = least === null || trip.cents < least.cents ? trip : least;
  }

  return least;
}

function isEmpty({ days, stay }: TripDraft): boolean {
  return stay === null && days.every(({ stops }) => stops.length === 0);
}

/** All the trips with a single stop, for somebody who does not sleep there. */
function loneStops(problem: TripProblem): TripDraft[] {
  const { days } = problem.choices;

  return days
    .flatMap(({ parts }, index) =>
      parts
        .flatMap(({ choices }) => choices)
        .map(choice => {
          const stops = days.map((_, other) => (other === index ? [choice] : []));

          return layTrip(problem, null, stops);
        }),
    )
    .filter(trip => trip !== null);
}

/** The trip with the highest worth; the first one, among equals. */
function firstBy(trips: readonly TripDraft[], worthOf: (trip: TripDraft) => number): TripDraft | null {
  return trips.reduce<TripDraft | null>(
    (best, trip) => (best === null || worthOf(trip) > worthOf(best) ? trip : best),
    null,
  );
}

function draw(problem: TripProblem, price: number, stay: StayChoice | null): TripDraft {
  const { days: all } = problem.choices;
  const days: DayDraft[] = [];

  for (const day of all) {
    const seen = seenIn(choicesIn(days));
    const at = { day: stillFree(day, seen), stay, isLast: days.length === all.length - 1 };

    days.push(drawDay(problem, at, { price, seen, most: Number.POSITIVE_INFINITY }));
  }

  return tripOf(problem, stay, days);
}

function bestStay(problem: TripProblem, price: number): StayChoice | null {
  const { choices, limits, middle, rideCents } = problem;
  let best: StayChoice | null = null;
  let highest = Number.NEGATIVE_INFINITY;

  for (const choice of choices.stays) {
    const leg = legFromStay(middle, choice.stay.position);
    const cents = choice.cents + (leg.ride ? 2 * choices.nights * rideCents : 0);
    const worth =
      choices.nights * (choice.quality - 2 * leg.loss) - price * cents - lossBeyond(problem, cents - limits.stay);

    if (worth > highest) {
      best = choice;
      highest = worth;
    }
  }

  return best;
}
