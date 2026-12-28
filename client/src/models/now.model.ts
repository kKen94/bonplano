/** What day and time it is in a city. */
export interface Now {
  /** As "2026-12-27". */
  readonly date: string;
  /** After midnight. */
  readonly minutes: number;
}
