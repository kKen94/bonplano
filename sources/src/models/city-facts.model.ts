import type { Attribution, Charge, City, Position, Purpose } from 'core';
import type { NotedSpend } from './evidence.model.ts';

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
  /**
   * What one usually spends in the other cities of its country, for each thing. It is for the places whose price no page
   * says, until enough pages say it of the others.
   */
  readonly usualSpends?: Readonly<Partial<Record<Purpose, NotedSpend>>>;
  /** The publishers that write for who visits the city, among the ones read about each thing. */
  readonly visitorGuides: { readonly food: readonly string[]; readonly visit: readonly string[] };
  /** What is asked on top of a stay, when somebody has read it: it wins over what the prices of the beds say. */
  readonly stayCharges?: readonly Charge[];
  /** How Inside Airbnb calls it, as "italy/emilia-romagna/bologna". Null when it has no table for it. */
  readonly bedsArea: string | null;
  /** Where the table of its events is, and who publishes it. Null when nobody does. */
  readonly agenda: { readonly table: string; readonly attribution: Omit<Attribution, 'date'> } | null;
  /** The days on which too many gems arrived, once somebody has looked at them: only then they count (ADR 0021). */
  readonly reportsChecked?: readonly string[];
}
