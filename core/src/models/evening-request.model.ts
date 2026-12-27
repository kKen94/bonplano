import type { PlanRequest } from './plan-request.model.ts';

/** The parts an evening is made of. Each can be left out. */
type EveningPart = 'stay' | 'dinner' | 'night-out';

/** What somebody asks for, when they ask for an evening. */
export interface EveningRequest extends PlanRequest {
  /** When dinner starts, in minutes after midnight, or when the evening does if there is no dinner. */
  readonly start: number;
  /** At least one. */
  readonly parts: readonly EveningPart[];
}
