import type { OtherPlace } from './other-place.model.ts';
import type { WorldPlace } from './world-place.model.ts';

/** What a place is recognised by. */
export interface PlaceLook extends Pick<WorldPlace, 'position'> {
  /** The words of each of its names. */
  readonly names: readonly (readonly string[])[];
  readonly isBed: boolean;
}

/** A place that is already there, and what others say of it. */
export interface KnownPlace {
  readonly place: WorldPlace;
  readonly look: PlaceLook;
  readonly said: OtherPlace[];
}
