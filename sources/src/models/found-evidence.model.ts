import type { CityEvidence } from './evidence.model.ts';

/** What the guides say of a city, once a program has read them. */
export interface FoundEvidence {
  /** Null when the AI has answered enough for today: the rest is for tomorrow, and half of a city would look whole. */
  readonly evidence: CityEvidence | null;
  /** What happened, for whoever looks at the run. */
  readonly text: string;
}
