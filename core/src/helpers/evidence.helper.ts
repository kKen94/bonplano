import { EVIDENCE_HALF_LIFE, GENERIC_PRAISE } from '../constants.ts';

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

/**
 * Counts the years between two days.
 *
 * @param from the first day, as "2026-12-25".
 * @param to the second day, written in the same way.
 * @returns the years, negative when the second day comes first; NaN when one of them is not a day.
 */
export function yearsBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / MS_PER_YEAR;
}

/**
 * Tells how much a piece of evidence still counts: all of it on its first day, half after EVIDENCE_HALF_LIFE years, a
 * quarter after twice as many.
 *
 * @param date the day it was published, or null when the page does not say it.
 * @param today the day of the question.
 * @returns a number from 0 to 1. Without a day that can be read it is one half: neither new, nor worthless. A day still to
 *   come counts as today.
 */
export function freshness(date: string | null, today: string): number {
  const age = date === null ? Number.NaN : yearsBetween(date, today);

  return 0.5 ** (Number.isNaN(age) ? 1 : Math.max(0, age) / EVIDENCE_HALF_LIFE);
}

/**
 * Tells how much praise counts: more when it is recent, and when it says what is good.
 *
 * @param praise when it was given, and what exactly it praises.
 * @param today the day of the question, as "2026-12-25".
 * @returns a number from 0 to 1.
 */
export function praiseWeight(
  { date, praises }: { readonly date: string | null; readonly praises: readonly string[] },
  today: string,
): number {
  return freshness(date, today) * (praises.length === 0 ? GENERIC_PRAISE : 1);
}
