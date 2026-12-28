/** A place that somebody changed in a plan. */
export interface Swap {
  /** The day of the stop, as "2026-12-27", or null for the stay. */
  readonly date: string | null;
  readonly from: string;
  readonly to: string;
}
