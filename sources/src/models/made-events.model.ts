import type { Attribution } from 'core';
import type { EventsFound } from './agenda-event.model.ts';

/** What happens in a city. */
export interface MadeEvents extends EventsFound {
  /** Null when nobody publishes the events of that city. */
  readonly attribution: Attribution | null;
  /** One line for each thing to look at. */
  readonly problems: readonly string[];
}
