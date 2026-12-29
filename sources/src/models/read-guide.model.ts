import type { Article } from './article.model.ts';

/** The pages of a guide that may speak of a city. */
export interface FoundPages {
  /** Their addresses, the newest first. */
  readonly urls: readonly string[];
  /** The ones whose address has the name of a place, but not of the city: there may be one in another town. */
  readonly maybe: readonly string[];
  /** Why some maps of the site could not be read, one line for each. */
  readonly problems: readonly string[];
}

/** What was read of a guide about a city. */
export interface ReadGuide {
  readonly articles: readonly Article[];
  /** Why something could not be read, one line for each. */
  readonly problems: readonly string[];
}
