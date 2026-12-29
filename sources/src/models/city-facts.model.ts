import type { Attribution, City, Position } from 'core';

/** What is known about a city, and only the program needs. */
export interface CityFacts extends City {
  /** The country it is in, by its code: "IT". Its guides are the ones that write about that country. */
  readonly country: string;
  /** What it is called in the other languages of the guides: Florence, for Firenze. */
  readonly alsoCalled?: readonly string[];
  readonly center: Position;
  /** How far from the center a bed or an event can be. */
  readonly reachKm: number;
  /** What eating out costs there from one year to the next: only how it changes counts. */
  readonly restaurantPrices: {
    readonly byYear: Readonly<Record<string, number>>;
    readonly url: string;
    readonly date: string;
  };
  /** The publishers that write for who visits the city, among the ones read about each thing. */
  readonly visitorGuides: { readonly food: readonly string[]; readonly visit: readonly string[] };
  /** How Inside Airbnb calls it, as "italy/emilia-romagna/bologna". */
  readonly bedsArea: string;
  /** Where the table of its events is, and who publishes it. */
  readonly agenda: { readonly table: string; readonly attribution: Omit<Attribution, 'date'> };
  /** The days on which too many gems arrived, once somebody has looked at them: only then they count (ADR 0021). */
  readonly reportsChecked?: readonly string[];
}
