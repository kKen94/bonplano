export type ChargeName = 'tourist-tax' | 'cover-charge' | 'service' | 'sales-tax';

/** What a charge asks when the price is not above a limit. */
export interface ChargeRate {
  /** The highest price this rate is for, or null when it is for any price. */
  readonly upTo: number | null;
  /** The sum it asks whatever the price is. */
  readonly fixed: number;
  /** The part of the price it asks: 0.105 is ten and a half per cent. */
  readonly share: number;
  /** The most it asks, or null when it has no limit. */
  readonly atMost: number | null;
}

/**
 * What is asked on top of a price: a tourist tax, which is for each night, or a cover charge. Every city has its own and they change, so the code
 * knows none of them: they are data, with the page that says it and the day it was read.
 */
export interface Charge {
  readonly name: ChargeName;
  /** Whether the prices and the sums of its rates are for one person or for the whole bill. */
  readonly per: 'person' | 'bill';
  /** In order, from the lowest `upTo` to the highest. A price above all of them pays nothing. */
  readonly rates: readonly ChargeRate[];
  /** For a stay, the most nights it is asked for. Null when it is asked for all of them, and for any other place. */
  readonly mostNights: number | null;
  /** True when it is what such places usually ask, and nobody knows what this one does. */
  readonly estimated: boolean;
  readonly url: string;
  /** The day it was read, as "2026-12-27". */
  readonly date: string;
}
