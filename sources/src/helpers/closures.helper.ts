import { DAYS_CLOSED, type ListedPlace, addDays } from 'core';
import type { ReceivedReport } from '../models/received-report.model.ts';

/**
 * Finds the places that somebody found closed in the last thirty days.
 *
 * @param reports the reports of one city.
 * @param today the day it is there, as "2026-12-27".
 * @returns for each place, how many people said so and the last day that it happened.
 */
export function findClosures(
  reports: readonly ReceivedReport[],
  today: string,
): ReadonlyMap<string, NonNullable<ListedPlace['foundClosed']>> {
  const closures = new Map<string, NonNullable<ListedPlace['foundClosed']>>();

  for (const { report } of reports) {
    if (report.kind === 'closure' && report.date >= addDays(today, -DAYS_CLOSED)) {
      const { last = report.date, people = 0 } = closures.get(report.place) ?? {};

      closures.set(report.place, { people: people + 1, last: last > report.date ? last : report.date });
    }
  }

  return closures;
}
