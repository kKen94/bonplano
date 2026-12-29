import { type City, openOn, type PartTime, readOpeningHours } from 'core';
import { AROUND_MEALS, BREAKFAST, MEAL_TIMES, MORNING } from '../constants/facts.ts';
import { median } from './statistics.helper.ts';

/**
 * Works out when people eat in a city from when its restaurants are open, and the rest of the day from there.
 *
 * @param hours what each restaurant says, as the map writes it.
 * @returns null when too few of them say it: nobody knows then.
 */
export function mealTimes(hours: readonly string[]): City['times'] | null {
  const { closes, day, dinnerBeforeClosing, least, lunchAfterOpening, opens } = MEAL_TIMES;
  const days = hours.map(text => openOn(readOpeningHours(text) ?? [], day, []).open);
  const openings = days
    .map(spans => Math.min(...spans.map(({ from }) => from)))
    .filter(from => opens.from <= from && from <= opens.to);
  const closings = days.map(spans => Math.max(...spans.map(({ to }) => to))).filter(to => to >= closes);

  if (openings.length < least || closings.length < least) {
    return null;
  }

  const lunch = toHalfHour(median(openings) + lunchAfterOpening);
  const dinner = toHalfHour(median(closings) - dinnerBeforeClosing);

  return {
    breakfast: BREAKFAST,
    morning: { earliest: MORNING.earliest, usual: MORNING.usual, latest: lunch - MORNING.beforeLunch },
    lunch: partFrom(lunch, AROUND_MEALS.lunch),
    afternoon: partFrom(lunch, AROUND_MEALS.afternoon),
    dinner: partFrom(dinner, AROUND_MEALS.dinner),
    evening: partFrom(dinner, AROUND_MEALS.evening),
  };
}

function toHalfHour(minutes: number): number {
  return Math.round(minutes / MEAL_TIMES.roundTo) * MEAL_TIMES.roundTo;
}

/** The times of a part of the day, from the usual one of the meal that it goes with. */
function partFrom(meal: number, { earliest, latest, usual }: PartTime): PartTime {
  return { earliest: meal + earliest, usual: meal + usual, latest: meal + latest };
}
