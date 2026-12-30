/** How many places there are at each step of the making of the base: what is lost, and where. */
export interface BaseCounts {
  readonly onMap: number;
  readonly elsewhere: number;
  /** The ones of the base: all of them, the ones that both sources have, and the ones that the map does not. */
  readonly places: number;
  readonly confirmed: number;
  readonly onlyElsewhere: number;
  readonly files: number;
  readonly bytes: number;
}
