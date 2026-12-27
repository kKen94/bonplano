import type { TimeSpan } from './time-span.model.ts';
import type { DayChoice, StayChoice } from './trip-choices.model.ts';

/** A stop of a day that is still being put together. */
export interface DraftStop extends TimeSpan {
  readonly choice: DayChoice;
}

/** A day that is still being put together. */
export interface DayDraft {
  readonly stops: readonly DraftStop[];
  /** How good it is, before anybody looks at the money and at the other days. */
  readonly points: number;
  readonly rides: number;
  /** What it costs to everybody together, in cents, with its rides. */
  readonly cents: number;
}

/** A trip that is still being put together. */
export interface TripDraft {
  readonly stay: StayChoice | null;
  readonly days: readonly DayDraft[];
  readonly cents: number;
  /** How good it is, all things considered. */
  readonly score: number;
}
