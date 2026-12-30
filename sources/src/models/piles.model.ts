import type { Position } from 'core';

/** Places put aside by the part of the world they are in, on the disk because they are too many for the memory. */
export interface Piles<Place extends { readonly position: Position }> {
  readonly add: (places: readonly Place[]) => Promise<void>;
  /** The parts of the world that have some, once all of them have been added. */
  readonly areas: () => Promise<readonly string[]>;
  /** Takes the places of a part of the world, with the ones right beyond its edges, and leaves none of them there. */
  readonly take: (area: string) => Promise<readonly Place[]>;
}
