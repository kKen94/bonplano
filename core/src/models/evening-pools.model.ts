import type { Bar, Dinner, CityEvent, Stay } from './place.model.ts';

/** What a search can choose for one part of the evening. */
export interface Candidate<Choice> {
  readonly choice: Choice;
  /** What it costs to everybody together, in cents, with its charges. */
  readonly cents: number;
  /** How good it is for this evening: 100 for the best place of its kind, up to 130 for the best night out. */
  readonly quality: number;
  /** What it brings to this search: its quality, less what it has in common with the evenings already proposed. */
  readonly rank: number;
}

/** What to do after dinner, or before it: an event, a drink, or both. */
export interface NightOut {
  readonly event: CityEvent | null;
  readonly bar: Bar | null;
}

/** What things usually cost there to everybody together, in cents: half of those that are not free cost less. */
export interface UsualCosts {
  /** An evening with the parts they asked for, and one thing to do besides dinner. */
  readonly evening: number;
  readonly nightOut: number;
}

/** What there is for each part, from the highest rank to the lowest. A part left out has one choice: nothing. */
export interface EveningPools {
  readonly stays: readonly Candidate<Stay | null>[];
  readonly dinners: readonly Candidate<Dinner | null>[];
  readonly nightsOut: readonly Candidate<NightOut>[];
  readonly usual: UsualCosts;
}
