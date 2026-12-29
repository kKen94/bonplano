import type { WrittenName } from './written-name.model.ts';

/** Where a text has a name of the map. */
export interface FoundName {
  readonly name: WrittenName;
  readonly from: number;
  readonly to: number;
  /** Whether it is written as a name, with a capital letter: "Oltre" is a restaurant, "oltre" is not. */
  readonly isCapital: boolean;
  /** Whether something around it says that it is a place: it has a line of its own, or it follows "trattoria". */
  readonly isIntroduced: boolean;
}

/** Where a page names a place: once at least. */
export type FoundNames = readonly [FoundName, ...FoundName[]];
