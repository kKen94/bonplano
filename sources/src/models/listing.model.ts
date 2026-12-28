import type { Position } from 'core';

/** A bed as Inside Airbnb lists it, with the price of some nights that somebody asked for. */
export interface Listing {
  readonly id: string;
  readonly url: string;
  readonly area: string;
  readonly position: Position;
  /** True when it is a whole home or a hotel room, false when somebody else lives there. */
  readonly private: boolean;
  readonly sleeps: number;
  readonly minNights: number;
  readonly rating: number;
  readonly reviews: number;
  readonly lastReview: string;
  /** Empty when it does not have one. */
  readonly licence: string;
  /** What one of those nights costs to everybody together. */
  readonly price: number;
  /** The first of those nights, as "2026-09-29". */
  readonly from: string;
  readonly nights: number;
}
