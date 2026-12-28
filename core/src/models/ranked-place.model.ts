import type { ComparedPrice } from './price.model.ts';
import type { Voice } from './voice.model.ts';

/** How much evidence there is, whatever it says. */
export type Certainty = 'low' | 'medium' | 'high';

/** A place in its order, with the reasons to show. */
export interface RankedPlace {
  readonly id: string;
  /** Puts the places in order and lets a plan choose between them. People never see it: they see the reasons. */
  readonly score: number;
  readonly certainty: Certainty;
  /** The independent voices for it, the one that counts most first. */
  readonly recommendedBy: readonly Voice[];
  readonly criticisedBy: readonly Voice[];
  /**
   * How many people who live there reported it. They are shown apart from the sites: the app takes their word for it.
   * When they did is not said: two reports of the same day would look like the ones of one person (ADR 0020).
   */
  readonly gemReports: number;
  /** Empty when no price can be compared: then the app says that it does not know. */
  readonly prices: readonly ComparedPrice[];
  /** The guides for visitors that name it. */
  readonly knownToVisitorsFrom: readonly string[];
}
