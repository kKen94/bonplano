import { DAY_MILLISECONDS } from '../constants.ts';

/** How many days there are from one date to another, each as "2026-12-27". Not a number when one is not a date. */
export function daysBetween(from: string, to: string): number {
  // Both at midnight in Greenwich, where every day has 24 hours.
  return (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MILLISECONDS;
}

/** Tells whether a text is a day, as "2026-12-27": the 30th of February is not. */
export function isDay(text: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && daysBetween(text, text) === 0 && addDays(text, 0) === text;
}

/** The date some days after another. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MILLISECONDS).toISOString().slice(0, 10);
}

/** The day it is in a place, as "2026-12-27": at eleven in the evening in New York it is already tomorrow in Rome. */
export function dayIn(timeZone: string, now: Date): string {
  // Sweden writes its dates the way the ISO does.
  return new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short' }).format(now);
}
