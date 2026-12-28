import { DAY } from '@/constants/clock';

/** Days are written as "2026-12-27" and counted on the calendar, never in hours: a day can have 23 of them, or 25. */
function toMoment(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

/** Whether a text is a day that exists: the 30th of February does not. */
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

/** Some days in a row, from the first one. */
export function daysFrom(date: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => addDays(date, index));
}

/** How many days there are from one to another: less than zero when the second comes first. */
export function daysBetween(from: string, to: string): number {
  return Math.round((toMoment(to).getTime() - toMoment(from).getTime()) / DAY);
}

/** The day of the week, from Monday as 1 to Sunday as 7. */
export function weekdayOf(date: string): number {
  return toMoment(date).getUTCDay() || 7;
}

/** The month of a day, as "2026-12". */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** The month that comes some months after another, or before it. */
export function addMonths(month: string, months: number): string {
  const moment = toMoment(`${month}-01`);
  moment.setUTCMonth(moment.getUTCMonth() + months);

  return monthOf(moment.toISOString());
}

/**
 * Lays a month out as a calendar does.
 *
 * @param month as "2026-12".
 * @returns its weeks, from Monday to Sunday, with null where a week has days of another month.
 */
export function weeksOf(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const start = addDays(first, 1 - weekdayOf(first));
  const weeks: (string | null)[][] = [];

  for (let monday = start; monthOf(monday) <= month; monday = addDays(monday, 7)) {
    weeks.push(daysFrom(monday, 7).map(day => (monthOf(day) === month ? day : null)));
  }

  return weeks;
}

/**
 * Writes a day as the reader's language does.
 *
 * @param date the day, as "2026-12-27".
 * @param language the language of the app.
 * @param parts what to write of it, for example its weekday.
 */
export function formatDay(date: string, language: string, parts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(language, { ...parts, timeZone: 'UTC' }).format(toMoment(date));
}
