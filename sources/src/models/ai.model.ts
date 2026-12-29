import type { QUESTIONS } from '../constants/judging.ts';

type Questions = typeof QUESTIONS;

/** Who asks the AI. */
export interface AiAccount {
  readonly account: string;
  readonly key: string;
}

/** How likely each answer to each question is, from 0 to 1. */
export type Judgement = {
  readonly [Question in keyof Questions]: Readonly<Partial<Record<keyof Questions[Question]['criteria'], number>>>;
};

/** What the AI is told: the text, and what it is about. */
export type AiState = Readonly<Record<string, string | null>>;

/** A question, and the answers to choose from: what each one is called, and what it means. */
export interface AiQuestion {
  readonly instructions: string;
  readonly criteria: Readonly<Record<string, string>>;
}

/** How likely each answer is, for each question. */
export type AiAnswers = Readonly<Record<string, Readonly<Record<string, number>>>>;

/** Whatever can be asked about a text. The answers are null when what is free is over for today. */
export interface Ai {
  /** What the text thinks of a place. */
  readonly judge: (size: 'small' | 'large', state: AiState) => Promise<Judgement | null>;
  /** Which one of some answers is right, and how likely each is. */
  readonly choose: (state: AiState, question: AiQuestion) => Promise<AiAnswers[string] | null>;
}

/** The answers to a question, as they are kept. */
export interface KeptAnswers {
  readonly day: string;
  readonly neurons: number;
  readonly answers: AiAnswers;
}
