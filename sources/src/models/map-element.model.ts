import type { Position } from 'core';

/** Something that the map has, with the tags that matter. */
interface MapElement {
  readonly id: number;
  readonly tags: Readonly<Record<string, string>>;
  /** The day somebody last changed it. */
  readonly date: string;
}

export interface MapPoint extends MapElement {
  readonly position: Position;
}

/** Which of the points of a group is a place, and the numbers that the keys and the values of its tags have there. */
export interface TaggedPoint {
  readonly index: number;
  readonly tags: readonly (readonly [key: number, value: number])[];
}

/** A line, which is made of points, or a group, which is made of lines. */
export interface MapShape extends MapElement {
  /** The ids of some of its parts, one as far from the next as the others: they are enough to know where it is. */
  readonly parts: readonly number[];
}
