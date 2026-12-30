import type { Position } from 'core';

/** Things kept by where they are. */
export interface Grid<Thing> {
  readonly add: (position: Position, thing: Thing) => void;
  /** All the things that are near a point, and some that are a bit farther. */
  readonly near: (position: Position) => readonly Thing[];
}
