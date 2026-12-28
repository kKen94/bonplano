import type { PlannedDay } from 'core';

export interface DayChipsProps {
  readonly days: readonly PlannedDay[];
  /** The day on the page, as "2026-12-27". */
  readonly shown: string;
  readonly onShow: (date: string) => void;
}
