import { addDays } from 'core';
import { LAST_ON_THE_CLOCK } from '@/constants/clock';
import { FIRST_WEEKDAY, LATEST_FOR_TODAY, TIME_TO_GET_THERE } from '@/constants/question';
import { weekdayOf } from '@/helpers/calendar.helper';
import { nowIn } from '@/helpers/clock.helper';
import type { CityEntry } from '@/models/city-data.model';
import type { Now } from '@/models/now.model';
import type { Draft, Question } from '@/models/question.model';

/** The city that somebody picked or, when they have not, the first one. Undefined when there are none. */
export function cityOf({ city }: Draft, cities: readonly CityEntry[]): CityEntry | undefined {
  return cities.find(({ id }) => id === city) ?? cities[0];
}

/** The day to propose: the next Saturday, or today when it is one and the evening is still to come. */
function firstDay({ date, minutes }: Now): string {
  const days = (FIRST_WEEKDAY - weekdayOf(date) + 7) % 7;

  return addDays(date, days === 0 && minutes > LATEST_FOR_TODAY ? 7 : days);
}

/**
 * The soonest that somebody who asks at a moment can be somewhere, in minutes after midnight. Just before midnight it is
 * still today: an address says "00:15" as a clock does, and it would be the first quarter of an hour of the same day.
 */
export function soonestIn(timeZone: string, moment: number): number {
  const { atLeast, roundTo } = TIME_TO_GET_THERE;

  return Math.min(LAST_ON_THE_CLOCK, Math.ceil((nowIn(timeZone, moment).minutes + atLeast) / roundTo) * roundTo);
}

/**
 * Makes a question of what somebody has picked so far: what they have not picked is as the app proposes it.
 *
 * @param draft what they have picked.
 * @param city where, with the time that its clocks tell.
 * @param moment when they ask, in milliseconds.
 */
export function toQuestion(draft: Draft, city: CityEntry, moment: number): Question {
  const now = nowIn(city.timeZone, moment);
  const date = draft.date ?? firstDay(now);

  return {
    ...draft,
    city: city.id,
    date,
    since: date === now.date ? (draft.since ?? soonestIn(city.timeZone, moment)) : null,
  };
}

/**
 * The same draft without a day that is over, and without what was found closed: whoever goes back to the form asks from
 * now on, and the proposals leave out what is closed now.
 */
export function withoutThePast(draft: Draft, { timeZone }: CityEntry, moment: number): Draft {
  const { date } = nowIn(timeZone, moment);

  return { ...draft, date: draft.date === null || draft.date < date ? null : draft.date, since: null, without: [] };
}
