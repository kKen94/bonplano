/** What was found, and what somebody has to look at. */
export interface Findings<T> {
  readonly found: readonly T[];
  readonly problems: readonly string[];
}
