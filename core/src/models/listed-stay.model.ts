import type { Position } from './position.model.ts';

/** Somewhere to sleep, in the file of a city. */
export interface ListedStay {
  readonly id: string;
  /** Where to look for the price of the night one wants, and to book. */
  readonly url: string;
  readonly area: string;
  readonly position: Position;
  /** True when nobody else lives or sleeps there. */
  readonly private: boolean;
  readonly sleeps: number;
  readonly minNights: number;
  /** What a usual night costs to everybody together: the price of a given night is not in the open data. */
  readonly price: number;
  readonly quality: number;
  /** The average of its reviews, out of 5. */
  readonly rating: number;
  readonly reviews: number;
}
