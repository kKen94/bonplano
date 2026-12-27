import { EARLIER_DINNER, EVENT_WORTH_MOVING_DINNER, POINTS_FOR_AN_EVENT } from '../constants.ts';
import type { CityEvent } from '../models/place.model.ts';
import type { SettledTrip } from '../models/settled-trip.model.ts';
import type { EarlierDinner } from '../models/suggestion.model.ts';
import type { DayChoice, DayChoices, PartChoices } from '../models/trip-choices.model.ts';
import type { DayDraft, TripDraft } from '../models/trip-draft.model.ts';
import type { TripOffer } from '../models/trip-offer.model.ts';
import type { TripPlan } from '../models/trip-plan.model.ts';
import type { TripRequest } from '../models/trip-request.model.ts';
import { isDone, seenIn } from './repeats.helper.ts';
import { settleTrip } from './settle-trip.helper.ts';
import { exactly } from './stop-time.helper.ts';
import { drawDay, layDay, layTrip } from './trip-draw.helper.ts';
import { toTripPlan } from './trip-plan.helper.ts';
import { tripOf } from './trip-score.helper.ts';

/** An event that somebody would like, and the day it is on. */
interface Wish {
  readonly event: CityEvent;
  readonly choice: DayChoice;
  /** The index of the day. */
  readonly day: number;
}

/**
 * Looks for an event that somebody would like and that they miss only because of when they want to have dinner.
 *
 * @param offer what the city offers.
 * @param request what somebody asks for.
 * @param best the best trip for them, as it is.
 * @returns the best trip with such an event, and when dinner would start that day: at most an hour earlier, and never
 *   before the city has dinner. Null when there is none, or when the trip would get worse for it.
 */
export function suggestEarlierTripDinner(
  offer: TripOffer,
  request: TripRequest,
  best: TripPlan,
): EarlierDinner<TripPlan> | null {
  const { dinnerAt } = request;
  const trip = settleTrip(offer, request, best);
  const now = layTrip(trip.problem, trip.stay, trip.stops);

  if (dinnerAt === null || now === null) {
    return null;
  }

  const starts = EARLIER_DINNER.map(minutes => dinnerAt - minutes).filter(
    start => start >= offer.times.dinner.earliest,
  );
  const found = wishesFor(request, trip)
    .filter(wish => withEvent(trip, now, wish, dinnerAt) === null)
    .flatMap(wish => soonestFor(trip, now, wish, starts))
    .filter(({ next }) => next.score > now.score - POINTS_FOR_AN_EVENT)
    .sort((a, b) => b.next.score - a.next.score)
    .at(0);

  return found === undefined
    ? null
    : { event: found.event, start: found.start, plan: toTripPlan(trip.problem, found.next) };
}

/** The events somebody would move dinner for, on the evenings when dinner is still at the time they asked for. */
function wishesFor({ dinnerAt, eventCategories }: TripRequest, { problem, stops }: SettledTrip): Wish[] {
  return problem.choices.days.flatMap(({ parts }, day) => {
    const seen = seenIn(stops.toSpliced(day, 1).flat());
    const isAsAsked = parts.some(({ part, time }) => part === 'dinner' && time.usual === dinnerAt);
    const evening = isAsAsked ? parts.find(({ part }) => part === 'evening') : undefined;

    return (evening?.choices ?? []).flatMap(choice => {
      const { place: event } = choice;
      const isWished =
        event.type === 'event' &&
        (eventCategories.length > 0 || event.quality >= EVENT_WORTH_MOVING_DINNER) &&
        !isDone(choice, seen);

      return isWished ? [{ choice, day, event }] : [];
    });
  });
}

/** Moves dinner as little as it takes. */
function soonestFor(
  trip: SettledTrip,
  now: TripDraft,
  wish: Wish,
  starts: readonly number[],
): { readonly event: CityEvent; readonly start: number; readonly next: TripDraft }[] {
  for (const start of starts) {
    const next = withEvent(trip, now, wish, start);

    if (next !== null) {
      return [{ event: wish.event, start, next }];
    }
  }

  return [];
}

/**
 * The same trip, with an event on one of its evenings and dinner at a certain time that day. Dinner can be somewhere
 * else, and there can be a drink after the event; the rest is as it was. Null when there is no time or money for it.
 */
function withEvent(
  { problem, stay, stops }: SettledTrip,
  now: TripDraft,
  { choice: event, day: index }: Wish,
  start: number,
): TripDraft | null {
  const { parts, ...day } = problem.choices.days[index] as DayChoices;
  const rest = (stops[index] as readonly DayChoice[]).filter(({ part }) => part !== 'dinner' && part !== 'evening');
  const partWith = (part: PartChoices): PartChoices => {
    if (part.part === 'dinner') {
      return { ...part, time: exactly(start) };
    }

    const choices = [event, ...rest].filter(choice => choice.part === part.part);

    return { ...part, choices, needed: choices.length > 0 };
  };
  const at = { stay, day: { ...day, parts: parts.map(partWith) }, isLast: index === stops.length - 1 };
  const most = problem.terms.budget - now.cents + (now.days[index] as DayDraft).cents;
  const drawn = drawDay(problem, at, { price: 0, seen: seenIn(stops.toSpliced(index, 1).flat()), most });
  const there = drawn.stops.map(({ choice }) => choice);
  const isWhole =
    [event, ...rest].every(choice => there.includes(choice)) && there.some(({ part }) => part === 'dinner');

  if (!isWhole) {
    return null;
  }

  return parts
    .flatMap(({ choices }) => choices.filter(({ place }) => place.type === 'bar'))
    .flatMap(drink => layDay(problem, at, [...there, drink]) ?? [])
    .filter(({ cents }) => cents <= most)
    .map(next => tripOf(problem, stay, now.days.with(index, next)))
    .reduce(
      (best, trip) => (trip.score > best.score ? trip : best),
      tripOf(problem, stay, now.days.with(index, drawn)),
    );
}
