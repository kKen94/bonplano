import type { Swap } from './swap.model';

/** What the address of a proposal says beside the question. */
export interface ShownPlan {
  /** Which of the proposals, from 1. */
  readonly number: number;
  /** The day to show, as "2026-12-27", or nothing for the first one. */
  readonly day: string;
  /** What somebody changed in it, in the order they did. */
  readonly swaps: readonly Swap[];
  readonly showDay: (date: string) => void;
  /** Null when its address has no room for one more change. */
  readonly swap: ((swap: Swap) => void) | null;
}
