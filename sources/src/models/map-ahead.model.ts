/** How much of the map is held at a time by whoever reads it. */
export interface MapAhead {
  /** How long a piece of the file is, and how many of them are asked for ahead of the one that is being read. */
  readonly bytes: number;
  readonly pieces: number;
  /** How many blocks are opened ahead. */
  readonly blocks: number;
}
