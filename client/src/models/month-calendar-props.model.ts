export interface MonthCalendarProps {
  /** The day that is picked now, as "2026-12-27". */
  readonly chosen: string;
  /** The first day that can be picked, and the last. */
  readonly first: string;
  readonly last: string;
  readonly onChoose: (date: string) => void;
}
