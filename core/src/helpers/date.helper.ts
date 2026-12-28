import { MS_PER_DAY } from '../constants.ts';

/** Days are counted on the calendar of Greenwich, where every day has 24 hours: elsewhere one can have 23, or 25. */
function toMoment(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

/** Tells whether a text is a day, as "2026-12-27": the 30th of February is not. */
export function isDay(text: string): boolean {
  if (!/^\d{4}-\d\d-\d\d$/.test(text)) {
    return false;
  }

  const moment = toMoment(text);

  return !Number.isNaN(moment.getTime()) && moment.toISOString().startsWith(text);
}

/** The day that comes some days after another, or before it. */
export function addDays(date: string, days: number): string {
  const moment = toMoment(date);
  moment.setUTCDate(moment.getUTCDate() + days);

  return moment.toISOString().slice(0, 10);
}

/** How many days there are from one to another: less than zero when the second comes first, NaN when one is not a day. */
export function daysBetween(from: string, to: string): number {
  return (toMoment(to).getTime() - toMoment(from).getTime()) / MS_PER_DAY;
}
