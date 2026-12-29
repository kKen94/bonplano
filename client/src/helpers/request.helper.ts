import {
  type City,
  type CityFiles,
  DAY_PARTS,
  type DayPart,
  type EveningRequest,
  type TripRequest,
  type eveningOffer,
} from 'core';
import { LAST_MINUTE, PARTS_OF_SECTION } from '@/constants/question';
import { daysFrom } from '@/helpers/calendar.helper';
import { asksForBed } from '@/helpers/form.helper';
import type { Moment, Question } from '@/models/question.model';

/** All the days of a question, from the first to the last. */
export function daysOf({ date, length, nights }: Question): string[] {
  return daysFrom(date, length === 'trip' ? nights + 1 : 1);
}

/** Tells whether they ask for a bed where the app knows none: then it looks for the rest, and the page says so. */
export function lacksBeds(question: Question, { stays }: Pick<CityFiles, 'stays'>): boolean {
  return asksForBed(question) && stays.length === 0;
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
 * Turns a question about an evening into what the calculations want. They would find no evening at all if they were asked
 * for something that is not there: it is left out, and the page says what is missing.
 *
 * @param question what somebody asks.
 * @param files the city.
 * @param offer what there is that evening.
 */
export function toEveningRequest(
  question: Question,
  files: Pick<CityFiles, 'city' | 'stays'>,
  { bars, events }: Pick<ReturnType<typeof eveningOffer>, 'bars' | 'events'>,
): EveningRequest {
  const { times } = files.city;
  const { dinnerAt, sections, since } = question;
  const wanted = sections.includes('eat') ? (dinnerAt ?? times.dinner.usual) : times.dinner.earliest;
  // A bar whose hours nobody knows can be proposed, and one that is closed that day cannot.
  const isAnythingOn = events.length > 0 || bars.some(({ open }) => open?.length !== 0);
  const parts = [
    ...(asksForBed(question) && files.stays.length > 0 ? (['stay'] as const) : []),
    ...(sections.includes('eat') ? (['dinner'] as const) : []),
    ...(sections.includes('fun') && isAnythingOn ? (['night-out'] as const) : []),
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
 * Turns a question about a day, or more, into what the calculations want. Where the app knows no beds they look for the
 * days alone.
 *
 * @param question what somebody asks.
 * @param files the city: when people there have lunch says what "in the afternoon" means.
 */
export function toTripRequest(question: Question, files: Pick<CityFiles, 'city' | 'stays'>): TripRequest {
  const { times } = files.city;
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
    stay: asksForBed(question) && files.stays.length > 0,
    dinnerAt,
    lunchKinds: [],
    visitCategories: visits,
    days: dates.map(dayOf),
  };
}
