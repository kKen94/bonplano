export interface CalendarDayProps {
  /** As "2026-12-27". */
  readonly day: string;
  /** The day in full, for who hears the app. */
  readonly label: string;
  readonly chosen: boolean;
  /** True when it cannot be picked. */
  readonly disabled: boolean;
  readonly onChoose: (day: string) => void;
}
