import type { WorldPlace } from './world-place.model.ts';

/** Whoever knows the names of the chains, once it has seen the places of the world. */
export interface ChainFinder {
  readonly learn: (place: Pick<WorldPlace, 'tags'>) => void;
  /** Takes the chains away from all the places of a part of the world. */
  readonly withoutChains: <Place extends WorldPlace>(places: readonly Place[]) => readonly Place[];
}
