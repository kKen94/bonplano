import type { SoughtPoints } from './sought-points.model.ts';

/** The lines that matter: which points are looked for to know where they are, and the ones of the lines of the groups. */
export interface FoundLines {
  readonly points: SoughtPoints;
  readonly byLine: ReadonlyMap<number, readonly number[]>;
}
