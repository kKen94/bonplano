import type { Attribution } from 'core';
import type { CityList } from './city-list.model.ts';

/** A file of a city before it is written. */
export interface CityFile {
  readonly name: string;
  /** Null when nobody publishes what it is for, and there is nothing in it. */
  readonly attribution: Attribution | null;
  /** What holds for all that is in its lists, by its name in the file. */
  readonly facts?: Readonly<Record<string, unknown>>;
  /** By their name in the file. */
  readonly lists: Readonly<Record<string, CityList>>;
}
