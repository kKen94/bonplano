import { FIRST_GEM_REPORT, MAX_WEIGHT_OF_GEM_REPORTS } from '../constants.ts';
import type { GemReport } from '../models/gem-report.model.ts';
import { praiseWeight } from './evidence.helper.ts';

/**
 * Tells how much the people who reported a place count together: the more they are, the less each new one adds.
 *
 * @param reports the reports of one place, each by a different person.
 * @param today the day of the question, as "2026-12-25".
 * @returns a number from 0 to MAX_WEIGHT_OF_GEM_REPORTS, where 1 is a site that recommends the place.
 */
export function gemReportsWeight(reports: readonly GemReport[], today: string): number {
  // A report that is old, or that does not say what to go there for, is only a part of a person.
  const people = reports.reduce((sum, report) => sum + praiseWeight(report, today), 0);

  return Math.min(MAX_WEIGHT_OF_GEM_REPORTS, FIRST_GEM_REPORT * Math.log2(1 + people));
}
