import type { DayPart, MealKind, StayKind } from 'core';

/** How long somebody can ask for: an evening, one day or some of its parts, or more days. */
export type Length = 'evening' | 'day' | 'trip';

/** The three sections of the app. */
export type Section = 'eat' | 'sleep' | 'fun';

/** When somebody arrives on the first day, and leaves on the last. */
export type Moment = 'morning' | 'afternoon' | 'evening';

/** What somebody asks the app, as the address of a page writes it. */
export interface Question {
  /** The id of the city. */
  readonly city: string;
  /** The day, or the first one, as "2026-12-27". */
  readonly date: string;
  /**
   * The soonest they can be somewhere on the first day, in minutes after midnight: who asks at nine does not have dinner
   * at eight. Null when the day has not begun.
   */
  readonly since: number | null;
  readonly budget: number;
  readonly people: number;
  readonly length: Length;
  /** For a trip. */
  readonly nights: number;
  readonly arrive: Moment;
  readonly leave: Moment;
  /** The parts of the day they want, for one day. At least one. */
  readonly parts: readonly DayPart[];
  /** What they want of an evening or of a trip. At least one. */
  readonly sections: readonly Section[];
  /** Where they would sleep, when they need a bed. At least one. */
  readonly stayKinds: readonly StayKind[];
  /** Empty when any kind will do, as for the tastes below. */
  readonly dinnerKinds: readonly MealKind[];
  /** In minutes after midnight. Null when any time will do. */
  readonly dinnerAt: number | null;
  readonly events: readonly string[];
  readonly bars: readonly string[];
  readonly visits: readonly string[];
  /** The places to leave out: whoever asks found them closed. */
  readonly without: readonly string[];
  /** True when they would rather use all the money than have only hidden gems. */
  readonly luxury: boolean;
}

/** A question that is still being written: nobody has picked a city, or a day, yet. */
export interface Draft extends Omit<Question, 'city' | 'date'> {
  readonly city: string | null;
  readonly date: string | null;
}
