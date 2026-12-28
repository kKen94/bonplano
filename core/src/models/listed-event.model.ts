import type { ListedHours, ListedPrice } from './listed-place.model.ts';
import type { Position } from './position.model.ts';
import type { TimeSpan } from './time-span.model.ts';

interface Listed {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly address: string | null;
  readonly position: Position;
  readonly categories: readonly string[];
  readonly price: ListedPrice;
  readonly quality: number;
}

/** When an event takes place. */
interface EventTime extends TimeSpan {
  /** As "2026-12-27". */
  readonly date: string;
}

/** Something that happens at its own time, in the file of a city. */
export interface ListedEvent extends Listed {
  readonly times: readonly EventTime[];
  /** True when it is how long such events usually last. */
  readonly endEstimated: boolean;
}

/** Something to see for some weeks, at any time while it is open. */
export interface ListedExhibition extends Listed {
  /** The first day, as "2026-12-27". */
  readonly from: string;
  /** The last day. */
  readonly to: string;
  readonly hours: ListedHours | null;
  readonly minutes: number;
}
