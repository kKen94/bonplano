import type { ListedHours, Position, Price, Voice } from 'core';

/** What a place can be recommended for. Each is compared with its own kind alone. */
export type EvidenceKind = 'breakfast' | 'restaurant' | 'pizza' | 'street-food' | 'bar' | 'visit';

/** A page that was read. */
interface ReadPage {
  /** Missing when it is signed by the editors, or by nobody. */
  readonly author?: string;
  readonly date?: string;
}

interface NotedVoice {
  readonly url: string;
  /** The guide whose choice the page reports. Missing when the page speaks for itself: its address says whose it is. */
  readonly by?: string;
  readonly opinion: Voice['opinion'];
  /** What it praises, in a few words of ours. */
  readonly praises?: readonly string[];
}

/** What one person spends there, as a page says it or as its menu adds up. */
export interface NotedSpend {
  readonly amount: number;
  /**
   * What was added up, as in "a first 14, a main 20, cover about 2", where "about" marks what we guessed, or the two ends
   * of what the page writes, as in "from 25 to 30". Missing when the page writes the amount.
   */
  readonly of?: string;
  /** Missing when there is nothing to pay, as in a street or a park. */
  readonly url?: string;
  readonly date: string;
}

export interface NotedEvidence {
  readonly voices: readonly NotedVoice[];
  readonly prices?: readonly Price[];
  /** Missing when nobody writes it. */
  readonly spend?: NotedSpend;
  /** Only when lunch has a price of its own. */
  readonly spendAtLunch?: NotedSpend;
  /** For a meal, when the map does not say it. */
  readonly cuisine?: string;
  /** What kind of bar, or of thing to see, it is. */
  readonly categories?: readonly string[];
  /** For something to see, how long it takes. */
  readonly minutes?: number;
}

export interface NotedPlace {
  /** The one it has on OpenStreetMap, as "n1704157708", or a name of ours when it is not there. */
  readonly id: string;
  readonly name: string;
  /** When the map writes another name; null when it writes none. */
  readonly nameOnMap?: string | null;
  /** Only for a place that is not on the map. */
  readonly where?: { readonly address: string; readonly position: Position };
  /** Its own site, once somebody has opened it: the ones on the map are not always theirs any more. */
  readonly website?: string;
  /** What its own site says: it counts more than the map. */
  readonly hours?: ListedHours;
  readonly evidence: Readonly<Partial<Record<EvidenceKind, NotedEvidence>>>;
}

/** What was read about a city, one page at a time: opinions, prices and hours, each with the page that says it. */
export interface CityEvidence {
  /** By their address. */
  readonly pages: Readonly<Record<string, ReadPage>>;
  readonly places: readonly NotedPlace[];
  /** The places that a guide names and that are not proposed, and why. */
  readonly leftOut: readonly { readonly name: string; readonly why: string }[];
}
