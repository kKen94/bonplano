import type { SettledTrip } from '../models/settled-trip.model.ts';
import type { DayChoice, DayChoices } from '../models/trip-choices.model.ts';
import type { TripOffer } from '../models/trip-offer.model.ts';
import type { TripPlan, TripStop } from '../models/trip-plan.model.ts';
import type { TripRequest } from '../models/trip-request.model.ts';
import { exactly } from './stop-time.helper.ts';
import { placesIn } from './trip-plan.helper.ts';
import { problemFor } from './trip-problem.helper.ts';

/**
 * Sees a trip as the choices it was made of, to change something in it and leave the rest as it is.
 *
 * @param offer what the city offers.
 * @param request what somebody asked for. A place they do not want any more stays, until another one takes its place.
 * @param plan the trip they are looking at.
 */
export function settleTrip(offer: TripOffer, request: TripRequest, plan: TripPlan): SettledTrip {
  const there = new Set(placesIn(plan));
  const problem = problemFor(offer, { ...request, without: request.without.filter(id => !there.has(id)) });
  const settled = problem.choices.days.map((asked, index) => {
    const stops = plan.days[index]?.stops ?? [];
    const day = request.dinnerAt === null ? asked : withDinnerAsItIs(asked, stops);

    return { day, stops: stops.flatMap(stop => choiceOf(stop, day) ?? []) };
  });

  return {
    problem: { ...problem, choices: { ...problem.choices, days: settled.map(({ day }) => day) } },
    stay: problem.choices.stays.find(({ stay }) => stay.id === plan.stay?.id) ?? null,
    stops: settled.map(({ stops }) => stops),
  };
}

/** Nothing, when the place is not there any more or is no longer what they want. */
function choiceOf({ part, place }: TripStop, { parts }: DayChoices): DayChoice | undefined {
  return parts.find(other => other.part === part)?.choices.find(choice => choice.place.id === place.id);
}

/** Whoever says when they want to have dinner may have agreed to have it earlier on one of the days. */
function withDinnerAsItIs(day: DayChoices, stops: readonly TripStop[]): DayChoices {
  const dinner = stops.find(({ part }) => part === 'dinner');

  return dinner === undefined
    ? day
    : {
        ...day,
        parts: day.parts.map(part => (part.part === 'dinner' ? { ...part, time: exactly(dinner.from) } : part)),
      };
}
