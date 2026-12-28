import type { Draft } from './question.model';

export interface GemInvitationProps {
  /** What they are asking: they find it again when they come back. */
  readonly draft: Draft;
}
