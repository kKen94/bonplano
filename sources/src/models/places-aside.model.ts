import type { OtherPlace } from './other-place.model.ts';
import type { Piles } from './piles.model.ts';
import type { WorldPlace } from './world-place.model.ts';

/** The places of the two sources, put aside by the part of the world they are in. */
export interface PlacesAside {
  readonly onMap: Piles<WorldPlace>;
  readonly elsewhere: Piles<OtherPlace>;
}
