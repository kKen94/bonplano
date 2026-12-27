import type { EveningStop } from './evening-plan.model.ts';
import type { TimeSpan } from './time-span.model.ts';

/** A place, and when to be there. */
export interface TimedStop extends TimeSpan {
  readonly place: EveningStop;
}
