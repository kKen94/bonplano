import type { TimeSpan } from './time-span.model.ts';

/** When a place is open on one day, for all that is known. */
export interface DayHours {
  /** The stretches of the day: empty when it is closed, null when nobody knows. */
  readonly open: readonly TimeSpan[] | null;
  /**
   * True on a public holiday, when the place does not say what it does then. `open` is what it does on the other days of
   * that kind.
   */
  readonly maybeClosed: boolean;
}
