import type { Span } from './wire.model.ts';

/**
 * What the elements are looked for by: the texts that matter as the key of a tag and as its value, each with a bit for
 * every tag it can be part of. The lowest one is for the name.
 */
export interface TagSieve {
  readonly keys: ReadonlyMap<string, number>;
  readonly values: ReadonlyMap<string, number>;
}

/** Some thousands of elements of the map, with the texts of their tags written once for all of them. */
export interface MapBlock {
  readonly bytes: Buffer;
  /** Where each text begins and ends, one after the other. */
  readonly texts: Int32Array;
  /** The bits that each text has as a key, and as a value. */
  readonly keys: Int32Array;
  readonly values: Int32Array;
  readonly groups: readonly Span[];
  /** How many billionths of a degree a step is, and how many milliseconds. */
  readonly degrees: number;
  readonly milliseconds: number;
}
