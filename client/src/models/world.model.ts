import type { WorldCity } from 'core';
import type { Findable } from './findable.model';

/** What each country is called, by its code and then by language: { "PT": { "en": "Portugal" } }. */
type Countries = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** One of the files that the list of the cities of the world is cut in. */
export interface WorldPart {
  readonly countries: Countries;
  /** The ones where more people live first. */
  readonly cities: readonly WorldCity[];
}

/** The same, ready to be looked for: a city is there once for each of its names. */
export interface World {
  readonly countries: Countries;
  readonly cities: readonly Findable<WorldCity>[];
}
