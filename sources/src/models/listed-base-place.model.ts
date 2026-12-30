/** A place of the base as its files have it. What nobody knows is null. */
export interface ListedBasePlace {
  readonly id: string;
  readonly name: string;
  /** For who does not read the letters of its name. Null when it is written in the ones of English. */
  readonly english: string | null;
  readonly latitude: number;
  readonly longitude: number;
  /** All that the map calls it, such as "museum;castle". */
  readonly kinds: string;
  readonly cuisine: string | null;
  readonly address: string | null;
  readonly site: string | null;
  readonly hours: string | null;
  /** The day somebody last changed it on the map, or the one of the list it comes from. */
  readonly date: string;
  /** Whether two sources have it, that do not take it from one another. */
  readonly isConfirmed: boolean;
}
