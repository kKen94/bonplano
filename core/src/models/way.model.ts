/** How to get from one place to the next. */
export interface Way {
  readonly minutesOnFoot: number;
  /** True when it is too far to walk, and it takes a ride. */
  readonly ride: boolean;
}
