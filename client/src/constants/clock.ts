/** A minute and a day, in milliseconds. Days are counted in UTC, where all of them last the same. */
export const MINUTE = 60_000;
export const DAY = 86_400_000;

/** The last time that a clock tells before midnight, in minutes: 23:59. */
export const LAST_ON_THE_CLOCK = 1439;

/** How often the pages look at the clock, in milliseconds. */
export const CLOCK_BEAT = 10_000;

/** The times of a plan are shown to the next five minutes. */
export const SHOWN_EVERY = 5;
