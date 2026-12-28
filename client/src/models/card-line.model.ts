/** A line of the card of a plan. */
export interface CardLine {
  readonly key: string;
  /** The time of a stop, or the day. */
  readonly when: string;
  readonly what: string;
}
