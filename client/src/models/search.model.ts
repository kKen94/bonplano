import type { TripPlan } from 'core';

/** A larger budget that would do much better, and what it would give. */
export interface Bigger {
  readonly budget: number;
  readonly plan: TripPlan;
}

/** An event that they would catch by having dinner earlier. */
export interface Earlier {
  readonly eventId: string;
  /** When the event starts and when dinner would, in minutes after midnight. */
  readonly eventAt: number;
  readonly dinnerAt: number;
  /** How much earlier that is. */
  readonly sooner: number;
}

/** What has been found so far for a question. */
export interface Search {
  /** False while there may be more to come. */
  readonly done: boolean;
  /** The proposals, the best first. An evening is a trip of one day. */
  readonly plans: readonly TripPlan[];
  /** With no proposals: the least that what they ask for costs, or null when there is nothing at any price. */
  readonly least: number | null;
  /** With no proposals: how many nights they can afford. */
  readonly nights: number;
  /** With no proposals: true when a room in the home of somebody else would make the money do. */
  readonly room: boolean;
  readonly bigger: Bigger | null;
  readonly earlier: Earlier | null;
}
