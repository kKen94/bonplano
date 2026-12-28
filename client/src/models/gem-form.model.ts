import type { GemDraft } from './gem-draft.model';

/** What the app says when somebody sends a hidden gem. */
export type GemAnswer =
  | { readonly kind: 'missingPlace' | 'missingPurpose' }
  /** The day they had already reported it. */
  | { readonly kind: 'already'; readonly date: string }
  /** The second is for a place that is not on the map. */
  | { readonly kind: 'thanks' | 'thanksByHand'; readonly name: string };

/** Everything that the form to report a place needs. */
export interface GemForm {
  readonly draft: GemDraft;
  readonly change: (changes: Partial<GemDraft>) => void;
  /** What came of the last time they sent it, until they change something. */
  readonly answer: GemAnswer | null;
  readonly send: () => void;
}
