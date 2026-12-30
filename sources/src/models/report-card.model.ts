import type { City, Position, Purpose } from 'core';

/** How the base is judged: by the evenings that the app would propose with it in some cities that nobody picked. */
export interface ReportCard {
  readonly about: string;
  /** How far from the centre one looks, from the nearest: the next one only until five evenings end with a night out. */
  readonly withinKm: readonly number[];
  readonly evening: { readonly budget: number; readonly people: number; readonly start: number };
  readonly times: City['times'];
  /** What one person spends in a usual place of each kind, and what a usual bed costs to everybody together. */
  readonly usualPrices: Readonly<Record<Exclude<Purpose, 'visit' | 'breakfast'>, number>>;
  readonly usualBed: number;
  readonly cities: readonly JudgedCity[];
}

export interface JudgedCity {
  /** The one it has on the map. */
  readonly id: string;
  readonly name: string;
  readonly country: string;
  readonly group: string;
  readonly position: Position;
}

/** What the base has for a city. */
export interface CityMark extends Pick<JudgedCity, 'name' | 'country' | 'group'> {
  readonly km: number;
  readonly eat: number;
  readonly drink: number;
  /** Where one could go after dinner beside the bars: cafés, cinemas, theatres and clubs. */
  readonly alsoOut: number;
  readonly sleep: number;
  readonly confirmed: number;
  readonly withHours: number;
  /** How many evenings, of the five that the app shows: with a bed and a dinner. */
  readonly evenings: number;
  /** How many of them have something to do after dinner too: the app proposes the others when it knows nothing else. */
  readonly nightsOut: number;
}
