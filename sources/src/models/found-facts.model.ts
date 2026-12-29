import type { CityFacts } from './city-facts.model.ts';

/** What the open data say of a city that nobody has looked at. */
export interface FoundFacts {
  readonly facts: CityFacts;
  /** What was found and where, for who looks at it before it is used. */
  readonly text: string;
}
