import type { Span } from './wire.model.ts';

/**
 * The part of the file where each kind of element is, from where a block begins to where another does. They come in this
 * order: a line is made of points, and a group of lines.
 */
export type MapSections = Readonly<Record<'points' | 'lines' | 'groups', Span>>;

/** Where a block begins, and the kind of its first elements by the key they have: a kind that comes later has a higher one. */
export interface MapMilestone {
  readonly at: number;
  readonly key: number;
}
