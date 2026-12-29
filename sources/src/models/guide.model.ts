import type { CityFacts } from './city-facts.model.ts';

/** A site that says which places are worth it, and that lets programs read it. */
export interface Guide {
  /** What its voices are counted by: its address without "www.". */
  readonly site: string;
  /** Where it is, as "https://www.a-guide.example". */
  readonly home: string;
  /** The country it writes about, by its code: "IT". */
  readonly country: string;
  /** The city that every page is about unless it says another, by its id on the map. Null when it writes about many. */
  readonly city: string | null;
  /** On what it writes for who comes from elsewhere: there it says how well known a place is, and not how good. */
  readonly forVisitors: readonly (keyof CityFacts['visitorGuides'])[];
  /** What it says of programs, and when somebody read it. The page is null when the site has none. */
  readonly conditions: { readonly url: string | null; readonly date: string };
}
