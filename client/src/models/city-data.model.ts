import type {
  Attribution,
  City,
  CityFiles,
  ListedEvent,
  ListedExhibition,
  ListedPlace,
  ListedStay,
  MapEntry,
} from 'core';
import type { Findable } from './findable.model';

/** What somebody publishes of a city, besides its places: the form does not ask for what the app does not know. */
export type CityHas = Readonly<Record<'stays' | 'events', boolean>>;

/** A city in the list of the ones that the app knows, with what the form needs before the rest of it arrives. */
export interface CityEntry extends Pick<City, 'id' | 'onMap' | 'name' | 'timeZone' | 'times'> {
  readonly has: CityHas;
}

export interface CityList {
  /** The ones that are ready, in the order they are shown. */
  readonly cities: readonly CityEntry[];
  /** Who publishes the list of all the others, or null when the site does not have it. */
  readonly world: Attribution | null;
}

/** What somebody can report in a city: all that the map has there, ready to be looked for. */
export interface CityMap {
  readonly attribution: Attribution;
  readonly places: readonly Findable<MapEntry>[];
}

/** Anything the files of a city list, whose name and sources are shown. */
export type Listed = ListedPlace | ListedEvent | ListedExhibition;

/** What the app has of a city, ready to be looked up. */
export interface CityData {
  readonly files: CityFiles;
  /** Who published the places, the beds and the events. Null when nobody does, and the app knows none there. */
  readonly attributions: Readonly<Record<'places', Attribution> & Record<'stays' | 'events', Attribution | null>>;
  readonly listed: ReadonlyMap<string, Listed>;
  readonly stays: ReadonlyMap<string, ListedStay>;
  /** The last day that has an event: beyond it nobody knows what there will be. */
  readonly lastEvent: string;
}
