/** A way to write the name of some places, in plain words: "trattoria da vito", or only "da vito". */
export interface WrittenName {
  readonly words: readonly string[];
  /** The ids of the places that are called just like that. */
  readonly places: readonly string[];
  /** The ids of the ones that have a longer name, which ends like that. */
  readonly longer: readonly string[];
}

/** The names on the map of a city, and what a reader has to know to recognise them in a page. */
export interface WrittenNames {
  /** By their first word, the longest first. */
  readonly byFirstWord: ReadonlyMap<string, readonly WrittenName[]>;
  /** What many names begin with, which says that a name follows: "osteria", "bar". */
  readonly kinds: ReadonlySet<string>;
  /** The streets without "via" or "piazza": what is called like one of them is more often the street. */
  readonly streets: ReadonlySet<string>;
}
