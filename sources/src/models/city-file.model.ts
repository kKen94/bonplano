import type { Attribution } from 'core';
import type { CityList } from './city-list.model.ts';

/** A file of a city before it is written. */
export interface CityFile {
  readonly name: string;
  readonly attribution: Attribution;
  /** By their name in the file. */
  readonly lists: Readonly<Record<string, CityList>>;
}
