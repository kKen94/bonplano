import type { DayPart, PartTime } from './day-part.model.ts';
import type { Position } from './position.model.ts';
import type { TimeSpan } from './time-span.model.ts';
import type { DayChoice } from './trip-choices.model.ts';
import type { DraftStop } from './trip-draft.model.ts';

/** A choice, and what it is worth to a search: its points, less what its money could do elsewhere. */
export interface PricedChoice {
  readonly choice: DayChoice;
  readonly worth: number;
}

/** What can fill a part of the day, the best first. */
export interface PricedPart {
  readonly part: DayPart;
  readonly time: PartTime;
  readonly choices: readonly PricedChoice[];
  /** What the day loses when it stays free, in points: nothing, for a part they can do without. */
  readonly lossIfFree: number;
  /** The most it can take, in cents, before the trip is out of balance. */
  readonly limit: number;
}

/** The day to put together. */
export interface DayTask extends TimeSpan {
  readonly parts: readonly PricedPart[];
  /** Where they wake up. Null when they do not sleep there. */
  readonly wakeAt: Position | null;
  /** Where they go back to sleep. Null when they leave, or do not sleep there. */
  readonly sleepAt: Position | null;
  /** What a ride costs to everybody together, in cents. */
  readonly rideCents: number;
  /** What its money could do elsewhere, in points. */
  readonly rideLoss: number;
  /** What every cent beyond the limit of a part loses, in points. */
  readonly lossBeyond: number;
  /** The most that the day can cost, in cents. */
  readonly most: number;
}

/** The beginning of a day, up to one of its stops. */
export interface Beginning {
  readonly stop: DraftStop | null;
  readonly previous: Beginning | null;
  /** The earliest the stop could have started. */
  readonly ready: number;
  /** When they are done with it. */
  readonly to: number;
  readonly points: number;
  readonly rides: number;
  readonly cents: number;
  /** The points, less what the money could do elsewhere. */
  readonly worth: number;
}
