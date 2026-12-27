import type { Way } from './way.model.ts';

/** The way between two stops of a day. */
export interface Leg extends Way {
  /** How long it takes, on foot or with a ride. */
  readonly minutes: number;
  /** What the day loses for it, in points of quality. */
  readonly loss: number;
}
