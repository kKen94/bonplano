import type { Asking } from './asked.model';

export interface AskingNoteProps {
  readonly asking: Exclude<Asking, { readonly status: 'ready' }>;
}
