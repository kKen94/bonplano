import type { DayPart, PartTime } from './day-part.model.ts';
import type { Stay } from './place.model.ts';
import type { TimeSpan } from './time-span.model.ts';
import type { TripPlace } from './trip-plan.model.ts';

/** Something that can fill a part of a day. */
export interface DayChoice {
  readonly part: DayPart;
  readonly place: TripPlace;
  /** What it costs to everybody together, in cents, with its charges. */
  readonly cents: number;
  /** How good it is for that day: 100 for the best place of its kind, up to 120 for something that is there only then. */
  readonly quality: number;
  /** What it is worth to have such a thing there, whichever it is: a table, or something to do. */
  readonly base: number;
  /** How long it takes, in minutes. */
  readonly minutes: number;
  /** What somebody would notice if it came back on another day: a cuisine, a kind of museum. */
  readonly styles: readonly string[];
}

/** What there is for one part of a day. */
export interface PartChoices {
  readonly part: DayPart;
  readonly time: PartTime;
  /** True when it stays free only if there is no other way, such as a meal: never to save money. */
  readonly needed: boolean;
  readonly choices: readonly DayChoice[];
}

/** One day of a trip: from when to when somebody is there, and what there is for each part, in order. */
export interface DayChoices extends TimeSpan {
  readonly date: string;
  readonly parts: readonly PartChoices[];
}

export interface StayChoice {
  readonly stay: Stay;
  /** How good a night there is. */
  readonly quality: number;
  /** What all the nights cost to everybody together, in cents, with the charges. */
  readonly cents: number;
}

/** All that a trip can be made of. */
export interface TripChoices {
  /** Empty when they do not need one. */
  readonly stays: readonly StayChoice[];
  /** How many nights they need a stay for: 0 when they do not. */
  readonly nights: number;
  readonly days: readonly DayChoices[];
  /** How many times each style can be there before it is too often: as many as it is common in the city. */
  readonly often: ReadonlyMap<string, number>;
}
