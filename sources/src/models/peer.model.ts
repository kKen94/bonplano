import type { RankedPlace } from 'core';
import type { NotedEvidence } from './evidence.model.ts';

/** A place among the ones it is compared with. */
export interface Peer {
  readonly noted: NotedEvidence;
  /** Null when nobody recommends it: it is there for its prices, which tell what is usual. */
  readonly ranked: RankedPlace | null;
}

export interface RecommendedPeer extends Peer {
  readonly ranked: RankedPlace;
}
