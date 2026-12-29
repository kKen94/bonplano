import type { Ai } from './ai.model.ts';
import type { Reader } from './reader.model.ts';

/** What it takes to find out what the guides say of a city. */
export interface EvidenceTools {
  /** Whatever tells what a page thinks of a place. */
  readonly ai: Ai;
  /** Whatever reads the map. */
  readonly reader: Reader;
  /** Makes whatever reads the pages of a guide. Each guide has its own, so that they do not wait for one another. */
  readonly readerOf: () => Reader;
}
