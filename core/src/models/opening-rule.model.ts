import type { TimeSpan } from './time-span.model.ts';

/**
 * Some days in a row. As "2026-12-24" when it is about one year, as "12-24" when it comes back every year: then it can
 * go past the end of the year.
 */
export interface DateRange {
  readonly from: string;
  readonly to: string;
}

/** One of the rules that opening hours are made of, such as "from Tuesday to Friday, from seven to eleven". */
export interface OpeningRule {
  /** Empty when it is for the whole year. */
  readonly dates: readonly DateRange[];
  /** From 0, for Sunday, to 6. Empty when it names none. */
  readonly weekdays: readonly number[];
  /** True when it names the public holidays. */
  readonly holidays: boolean;
  /** Empty when it says that the place is closed. */
  readonly spans: readonly TimeSpan[];
}
