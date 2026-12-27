import type { CityEvent } from './place.model.ts';
import type { DayChoice } from './trip-choices.model.ts';

/** An event that somebody would like, and the day it is on. */
export interface Wish {
  readonly event: CityEvent;
  readonly choice: DayChoice;
  /** The index of the day. */
  readonly day: number;
}
