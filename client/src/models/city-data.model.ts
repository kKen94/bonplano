import type { Attribution, City, CityFiles, ListedEvent, ListedExhibition, ListedPlace, ListedStay } from 'core';

/** A city in the list of the ones that the app knows, with what the form needs before the rest of it arrives. */
export type CityEntry = Pick<City, 'id' | 'name' | 'timeZone' | 'times'>;

/** Anything the files of a city list, whose name and sources are shown. */
export type Listed = ListedPlace | ListedEvent | ListedExhibition;

/** What the app has of a city, ready to be looked up. */
export interface CityData {
  readonly files: CityFiles;
  /** Who published the places, the beds and the events. */
  readonly attributions: Readonly<Record<'places' | 'stays' | 'events', Attribution>>;
  readonly listed: ReadonlyMap<string, Listed>;
  readonly stays: ReadonlyMap<string, ListedStay>;
  /** The last day that has an event: beyond it nobody knows what there will be. */
  readonly lastEvent: string;
}
