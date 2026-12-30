import type { WorldPlace } from './world-place.model.ts';

/** A place as somebody other than the map has it, in the words of the map. */
export interface OtherPlace extends Omit<WorldPlace, 'date'> {
  /** How sure they are that it is there, from 0 to 1. */
  readonly confidence: number;
  readonly isClosed: boolean;
}
