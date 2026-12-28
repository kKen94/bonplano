import type { Charge } from './charge.model.ts';
import type { DayPart, PartTime } from './day-part.model.ts';
import type { RideFare } from './ride-fare.model.ts';

/** What holds for a whole city. */
export interface City {
  readonly id: string;
  /** The one it has on OpenStreetMap, as "n667350399": it is how somebody who looks for it finds that it is ready. */
  readonly onMap: string;
  readonly name: string;
  /** The language that people speak there, as "it": what the guides praise is written in it. */
  readonly language: string;
  /** Where its time is read, as "Europe/Rome". */
  readonly timeZone: string;
  /** As "EUR". */
  readonly currency: string;
  readonly times: Readonly<Record<DayPart, PartTime>>;
  /** Null when nobody knows it. */
  readonly rideFare: RideFare | null;
  /** What is asked on top of the price of every stay. */
  readonly stayCharges: readonly Charge[];
  readonly holidays: PublicHolidays;
}

interface PublicHolidays {
  /** Each as "12-25" when it comes back every year on the same day, as "2027-03-29" when it moves. */
  readonly dates: readonly string[];
  /** The last day they are known for: the ones that move are written some years ahead. */
  readonly until: string;
  readonly url: string;
  /** The day the page was read. */
  readonly date: string;
}
