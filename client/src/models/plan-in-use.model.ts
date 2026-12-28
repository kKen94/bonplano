import type { TripPlan } from 'core';
import type { Asked } from './asked.model';
import type { Opened } from './opened.model';
import type { Swap } from './swap.model';

/** The plan that a page shows, with all that its parts need to be drawn and changed. */
export interface PlanInUse extends Asked {
  readonly plan: TripPlan;
  readonly opened: Opened;
  /** Changes a place with another. Null when the plan has been changed too many times for its address. */
  readonly swap: ((swap: Swap) => void) | null;
}
