import type { Candidate, NightOut } from './evening-pools.model.ts';
import type { Dinner, Stay } from './place.model.ts';
import type { TimedStop } from './timed-stop.model.ts';
import type { Way } from './way.model.ts';

/** A dinner and a night out that fit in time, before anybody chooses where to sleep. */
export interface Outing {
  readonly dinner: Candidate<Dinner | null>;
  readonly nightOut: Candidate<NightOut>;
  readonly stops: readonly TimedStop[];
  /** From the first stop to the last. */
  readonly kilometres: number;
  readonly waiting: number;
}

export interface Evening extends Outing {
  readonly stay: Candidate<Stay | null>;
}

/** What an evening costs, with the way to its first stop and the way back. */
export interface Bill {
  readonly there: Way | null;
  readonly back: Way | null;
  readonly rides: number;
  readonly rideCents: number;
  readonly cents: number;
  /** The longer one between the way there and the way back. */
  readonly kilometres: number;
}

/** What a search is after. */
export interface Goal {
  readonly toBeat: number;
  /** What an evening is worth: never more than its ranks together less `leastLoss`. Null when it cannot be done. */
  readonly worth: (evening: Evening) => number | null;
  /** What any evening whose places cost so many cents, or less, loses for sure. */
  readonly leastLoss: (cents: number) => number;
}

export interface Found {
  readonly evening: Evening;
  readonly value: number;
}
