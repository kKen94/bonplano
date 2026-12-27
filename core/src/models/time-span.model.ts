/**
 * A stretch of one evening, in minutes after the midnight before it: eight o'clock is 1200. The evening goes on after
 * midnight, so one in the morning is 1500.
 */
export interface TimeSpan {
  readonly from: number;
  readonly to: number;
}
