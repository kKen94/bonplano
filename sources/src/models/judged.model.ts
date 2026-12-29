import type { Judgement } from './ai.model.ts';
import type { NotedSpend } from './evidence.model.ts';
import type { Mention } from './mention.model.ts';

/** What a page says of a place. */
export interface JudgedMention {
  readonly mention: Mention;
  readonly opinion: 'for' | 'against';
  readonly use: keyof Judgement['use'];
  /** Missing when the page does not say what one spends there. */
  readonly spend?: NotedSpend;
}

/** What was asked of the AI, and whether something is left for tomorrow. */
export interface Judged {
  readonly mentions: readonly JudgedMention[];
  /** How many questions nobody has answered yet. */
  readonly left: number;
}
