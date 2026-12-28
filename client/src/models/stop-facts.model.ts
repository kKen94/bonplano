/** Something that the app says of a place. */
export interface Fact {
  readonly text: string;
  /** What comes after the text, in the language of the city: what a guide praises. */
  readonly said?: string;
}

/** A page to open. */
export interface FactLink {
  readonly label: string;
  readonly url: string;
}

/** All that there is to say of a stop, or of the stay. */
export interface StopFacts {
  /** What to know before going. */
  readonly facts: readonly Fact[];
  /** What could be a wasted trip, or null: somebody found it closed. */
  readonly caution: string | null;
  /** Why it was chosen. */
  readonly reasons: readonly Fact[];
  /** The pages that say all this, with the day they are from. */
  readonly sources: readonly FactLink[];
  /** Where to go on: its own page, the map, the page to book it. */
  readonly links: readonly FactLink[];
}
