import type { StepDirection } from 'core';

/** What somebody is typing. */
export interface Typing {
  readonly text: string;
  /** The budget to go back to, when all that was typed is deleted. */
  readonly before: number;
}

/** A budget while somebody types it, or moves it with the buttons, and what to call when they do. */
export interface TypedBudget {
  /** What the field shows while somebody types in it, or null when nobody does. */
  readonly typed: string | null;
  /** Whether the last change came from a button. */
  readonly stepped: boolean;
  readonly start: () => void;
  readonly type: (text: string) => void;
  readonly step: (direction: StepDirection) => void;
  readonly stop: () => void;
}
