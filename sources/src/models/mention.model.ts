import type { Article } from './article.model.ts';

/** A place that a page names, with the words around its name: they say whether it is worth going there. */
export interface Mention {
  /** The id of the place on the map. */
  readonly place: string;
  readonly name: string;
  readonly article: Omit<Article, 'text'>;
  readonly text: string;
  /** Whether the page seems to speak of it: a place named once, in the middle of a line, is seldom recommended there. */
  readonly isAbout: boolean;
}
