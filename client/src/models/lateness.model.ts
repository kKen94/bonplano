/** How a question stands beside the clock: whoever reads its answers may do it much later. */
export interface Lateness {
  /** True when its first day has passed. */
  readonly over: boolean;
  /** From when to ask again, in minutes after midnight, when the plans start at a time that has passed. */
  readonly askAgainFrom: number | null;
}
