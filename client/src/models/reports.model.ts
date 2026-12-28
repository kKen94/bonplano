import type { Report } from 'core';
import type { Followed } from './followed.model';
import type { KeptReport } from './kept-report.model';

type WithoutId<Any extends Report> = Any extends Report ? Omit<Any, 'id'> : never;

/** What somebody reports, before it has its number. */
export type NewReport = WithoutId<Report>;

/** What this phone has reported. */
export interface Reports {
  readonly kept: Followed<readonly KeptReport[]>;
  /**
   * Keeps a report until it is received. One about the same thing is not kept twice.
   *
   * @param report what somebody reports.
   * @param name what it is about, as they read it.
   * @param day the day it is there.
   */
  readonly add: (report: NewReport, name: string, day: string) => void;
  /** Forgets a report. When it has not left yet, it never does. */
  readonly forget: (id: string) => void;
  /** Sends at once what has not been received yet and, when it cannot, tries again for as long as the app is open. */
  readonly send: () => void;
}
