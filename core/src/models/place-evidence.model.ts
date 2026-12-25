import type { Price } from './price.model.ts';
import type { Voice } from './voice.model.ts';

/** Everything that was found about a place. */
export interface PlaceEvidence {
  readonly id: string;
  readonly voices: readonly Voice[];
  readonly prices: readonly Price[];
}
