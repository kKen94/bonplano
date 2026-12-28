import type { Position } from 'core';

/** A place as OpenStreetMap has it. */
export interface MapPlace {
  readonly position: Position;
  readonly tags: Readonly<Record<string, string>>;
  readonly url: string;
  /** The day somebody last changed it. */
  readonly date: string;
}
