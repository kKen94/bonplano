import type { Position } from '../models/position.model.ts';
import type { DayChoices } from '../models/trip-choices.model.ts';
import type { DayDraft, TripDraft } from '../models/trip-draft.model.ts';
import type { PlannedDay, TripPlan } from '../models/trip-plan.model.ts';
import type { TripProblem } from '../models/trip-problem.model.ts';
import type { Way } from '../models/way.model.ts';
import { legBetween } from './leg.helper.ts';
import { fromCents } from './money.helper.ts';
import { placeCosts } from './place-cost.helper.ts';
import { isBalanced } from './trip-score.helper.ts';

/** Tells a trip as the app shows it: with the bill, the ways and what is missing. */
export function toTripPlan(problem: TripProblem, trip: TripDraft): TripPlan {
  const { choices, terms } = problem;
  const stay = trip.stay?.stay ?? null;

  return {
    stay,
    stayCosts: stay === null ? [] : placeCosts(stay, terms.people, choices.nights),
    days: choices.days.map((day, index) =>
      toPlannedDay(problem, day, trip.days[index] as DayDraft, {
        wakeAt: stay?.position ?? null,
        sleepAt: index === choices.days.length - 1 ? null : (stay?.position ?? null),
      }),
    ),
    total: fromCents(trip.cents),
    ridesNotIncluded: terms.rideFare === null && trip.days.some(({ rides }) => rides > 0),
    balanced: isBalanced(problem, trip),
  };
}

/** The ids of all that is in a trip, the stay first. */
export function placesIn({ days, stay }: TripPlan): string[] {
  const stops = days.flatMap(day => day.stops.map(({ place }) => place.id));

  return stay === null ? stops : [stay.id, ...stops];
}

function toPlannedDay(
  { rideCents, terms }: TripProblem,
  { date, parts }: DayChoices,
  { cents, rides, stops }: DayDraft,
  { sleepAt, wakeAt }: { readonly sleepAt: Position | null; readonly wakeAt: Position | null },
): PlannedDay {
  const last = stops.at(-1)?.choice.place.position ?? null;
  const costs = stops.flatMap(({ choice }) => placeCosts(choice.place, terms.people));
  const { rideFare } = terms;

  return {
    date,
    stops: stops.map(({ choice, from, to }, index) => ({
      part: choice.part,
      place: choice.place,
      from,
      to,
      way: wayBetween(stops[index - 1]?.choice.place.position ?? wakeAt, choice.place.position),
    })),
    wayBack: wayBetween(last, sleepAt),
    missing: parts.map(({ part }) => part).filter(part => stops.every(({ choice }) => choice.part !== part)),
    costs:
      rides > 0 && rideFare !== null
        ? [
            ...costs,
            { name: 'rides', placeId: null, amount: fromCents(rides * rideCents), estimated: rideFare.estimated },
          ]
        : costs,
    total: fromCents(cents),
  };
}

function wayBetween(from: Position | null, to: Position | null): Way | null {
  if (from === null || to === null) {
    return null;
  }

  const { minutesOnFoot, ride } = legBetween(from, to);

  return { minutesOnFoot, ride };
}
