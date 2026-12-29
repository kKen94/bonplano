import type { CityFacts } from './city-facts.model.ts';
import type { CityEvidence } from './evidence.model.ts';
import type { Guide } from './guide.model.ts';

/** A city whose guides have been read. */
export interface ReadyCity {
  readonly facts: CityFacts;
  readonly evidence: CityEvidence;
}

/** What is known already when a new city is looked at. */
export interface KnownAlready {
  readonly guides: readonly Guide[];
  readonly ready: readonly ReadyCity[];
}
