import type { DinnerKind } from './evening-place.model.ts';

/** The parts an evening is made of. Each can be left out. */
type EveningPart = 'stay' | 'dinner' | 'night-out';

/** What somebody asks for. */
export interface EveningRequest {
  /** The most they want to spend, all together. */
  readonly budget: number;
  readonly people: number;
  /** When dinner starts, in minutes after midnight, or when the evening does if there is no dinner. */
  readonly start: number;
  /** At least one. */
  readonly parts: readonly EveningPart[];
  /** Empty when any kind of dinner will do. */
  readonly dinnerKinds: readonly DinnerKind[];
  /** The events they feel like. Empty when any will do. */
  readonly eventCategories: readonly string[];
  /** The places for a drink they feel like. Empty when any will do. */
  readonly barCategories: readonly string[];
  /** The ids of the places they do not want, such as one they found closed. */
  readonly without: readonly string[];
  /** True when they would rather use all the money and go up a level than have some left. */
  readonly spendMore: boolean;
}
