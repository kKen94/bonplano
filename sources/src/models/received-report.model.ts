import type { Report } from 'core';

/** A report, and the day it arrived. */
export interface ReceivedReport {
  /** In Greenwich, as "2026-12-28". */
  readonly day: string;
  readonly report: Report;
}
