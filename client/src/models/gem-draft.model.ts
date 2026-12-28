import type { Purpose } from 'core';
import type { FoundOption } from './search-field-props.model';

/** What somebody has said so far of a place that they want to report. */
export interface GemDraft {
  /** Whether they live there, or null until they say it. */
  readonly isLocal: boolean | null;
  /** What they are looking for in the list. */
  readonly typed: string;
  /** The place they picked, or null. */
  readonly place: FoundOption | null;
  /** What they write when the place is not in the list, or null while they look for it there. */
  readonly written: { readonly name: string; readonly street: string } | null;
  readonly purposes: readonly Purpose[];
}
