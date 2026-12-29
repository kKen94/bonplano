import type { Position, StayKind } from 'core';

/** A bed as Inside Airbnb lists it, with the price of some nights that somebody asked for. */
export interface Listing {
  readonly id: string;
  readonly url: string;
  readonly area: string;
  readonly position: Position;
  readonly kind: StayKind;
  readonly sleeps: number;
  readonly minNights: number;
  readonly rating: number;
  readonly reviews: number;
  readonly lastReview: string;
  /** Empty when it does not have one. */
  readonly licence: string;
  /** What one of those nights costs to everybody together, with the taxes that its site has already added. */
  readonly price: number;
  /** How much of it is taxes, for one person: the tourist tax, and sometimes the VAT. Zero when its site adds none. */
  readonly taxes: number;
  /** The first of those nights, as "2026-09-29". */
  readonly from: string;
  readonly nights: number;
}
