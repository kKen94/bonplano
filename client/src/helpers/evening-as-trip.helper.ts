import type { DayPart, EveningPlan, EveningRequest, TripPlan } from 'core';
import type { Question } from '@/models/question.model';

/** The part of the day that a stop of an evening fills. */
function partOf({ place }: EveningPlan['stops'][number]): DayPart {
  return place.type === 'dinner' ? 'dinner' : 'evening';
}

/** What somebody asked of an evening, and nobody looks for because it is not there. The bed is not a part of the day. */
export function partsLeftOut({ sections }: Question, { parts }: EveningRequest): readonly DayPart[] {
  return sections.includes('fun') && !parts.includes('night-out') ? ['evening'] : [];
}

/**
 * An evening is a trip of one day: the pages draw them both in the same way.
 *
 * @param plan the evening.
 * @param date its day.
 * @param missing what they asked for and is left free.
 */
export function asTrip(
  { costs, stay, stops, wayBack, ...plan }: EveningPlan,
  date: string,
  missing: readonly DayPart[] = [],
): TripPlan {
  const isOfStay = ({ placeId }: EveningPlan['costs'][number]): boolean => stay !== null && placeId === stay.id;
  const ofTheDay = costs.filter(cost => !isOfStay(cost));

  return {
    stay,
    stayCosts: costs.filter(isOfStay),
    days: [
      {
        date,
        stops: stops.map(stop => ({ ...stop, part: partOf(stop) })),
        wayBack,
        missing,
        costs: ofTheDay,
        total: ofTheDay.reduce((sum, { amount }) => sum + amount, 0),
      },
    ],
    total: plan.total,
    ridesNotIncluded: plan.ridesNotIncluded,
    balanced: plan.balanced,
  };
}

/** The evening that a trip of one day was made from, to look for something else in the place of one of its stops. */
export function asEvening({ days, stay, stayCosts, ...plan }: TripPlan): EveningPlan {
  return {
    ...plan,
    stay,
    stops: days.flatMap(({ stops }) => stops) as EveningPlan['stops'],
    wayBack: days[0]?.wayBack ?? null,
    costs: [...stayCosts, ...days.flatMap(({ costs }) => costs)],
    // It only compares evenings with each other, and nobody compares this one.
    score: 0,
  };
}
