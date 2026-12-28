import type { Fact } from './stop-facts.model';

export interface FactListProps {
  readonly facts: readonly Fact[];
  /** The language of the city: what a guide praises is written in it. */
  readonly spoken: string;
}
