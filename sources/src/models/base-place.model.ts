import type { WorldPlace } from './world-place.model.ts';

/** A place of the base, with what each of the two sources knows of it. */
export interface BasePlace extends WorldPlace {
  /** Whether both of them have it. A place that only one has is there too, but it is less sure. */
  readonly isConfirmed: boolean;
}
