import type { Position } from 'core';

/** A city or a town as the map has it. */
export interface MapCity {
  readonly id: string;
  readonly position: Position;
  /** A city is more than a town: the map decides, country by country. */
  readonly isCity: boolean;
  readonly name: string;
  /** Its name in the languages of the app, when the map has it. */
  readonly names: Readonly<Record<string, string>>;
  readonly people: number | null;
}
