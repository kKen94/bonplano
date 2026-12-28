import { type City, DAY_PARTS, type DayPart, type EveningRequest, type TripRequest } from 'core';
import { LAST_MINUTE, PARTS_OF_SECTION } from '@/constants/question';
import { daysFrom } from '@/helpers/calendar.helper';
import type { Moment, Question } from '@/models/question.model';

/** All the days of a question, from the first to the last. */
export function daysOf({ date, length, nights }: Question): string[] {
  return daysFrom(date, length === 'trip' ? nights + 1 : 1);
}

function common({
  bars,
  budget,
  dinnerKinds,
  events,
  luxury,
  people,
  stayKinds,
  without,
}: Question): Omit<EveningRequest, 'parts' | 'start'> {
  return {
    budget,
    people,
    stayKinds,
    dinnerKinds,
    eventCategories: events,
    barCategories: bars,
    without,
    spendMore: luxury,
  };
}

/**
 * Turns a question about an evening into what the calculations want.
 *
 * @param question what somebody asks.
 * @param city where.
 */
export function toEveningRequest(question: Question, { times }: City): EveningRequest {
  const { dinnerAt, sections, since } = question;
  const wanted = sections.includes('eat') ? (dinnerAt ?? times.dinner.usual) : times.dinner.earliest;
  const parts = [
    ...(sections.includes('sleep') ? (['stay'] as const) : []),
    ...(sections.includes('eat') ? (['dinner'] as const) : []),
    ...(sections.includes('fun') ? (['night-out'] as const) : []),
  ];

  return { ...common(question), start: Math.max(wanted, since ?? 0), parts };
}

/** The parts of the first day, from when somebody arrives. */
function fromArrival(moment: Moment): readonly DayPart[] {
  return DAY_PARTS.slice(DAY_PARTS.indexOf(moment === 'evening' ? 'dinner' : moment));
}

/** The parts of the last day, until somebody leaves: in the evening, after dinner. */
function untilDeparture(moment: Moment): readonly DayPart[] {
  return DAY_PARTS.slice(0, DAY_PARTS.indexOf(moment));
}

/** When they have to be done, to leave: before lunch, before dinner or after it. */
function departure(moment: Moment, { dinner, evening, lunch }: City['times']): number {
  return { morning: lunch.earliest, afternoon: dinner.earliest, evening: evening.latest }[moment];
}

/**
 * Turns a question about a day, or more, into what the calculations want.
 *
 * @param question what somebody asks.
 * @param city where: when people there have lunch says what "in the afternoon" means.
 */
export function toTripRequest(question: Question, { times }: City): TripRequest {
  const { arrive, dinnerAt, leave, length, sections, since, visits } = question;
  const isTrip = length === 'trip';
  const wanted = isTrip ? sections.flatMap(section => PARTS_OF_SECTION[section]) : question.parts;
  const dates = daysOf(question);
  const dayOf = (date: string, index: number): TripRequest['days'][number] => {
    const arrival = isTrip && index === 0 ? fromArrival(arrive) : [];
    const isLast = isTrip && index === dates.length - 1;
    const there = isLast ? untilDeparture(leave) : arrival.length > 0 ? arrival : DAY_PARTS;
    const from = Math.max(...arrival.slice(0, 1).map(part => times[part].earliest), index === 0 ? (since ?? 0) : 0);

    return {
      date,
      from,
      to: isLast ? departure(leave, times) : LAST_MINUTE,
      parts: there.filter(part => wanted.includes(part) && from <= times[part].latest),
    };
  };

  return {
    ...common(question),
    stay: isTrip && sections.includes('sleep'),
    dinnerAt,
    lunchKinds: [],
    visitCategories: visits,
    days: dates.map(dayOf),
  };
}
