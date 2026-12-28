/** How the app writes a day: in a title, in a short line, in a sentence, and at the top of a calendar. */
export const LONG_DAY = { weekday: 'long', day: 'numeric', month: 'long' } as const;
export const MEDIUM_DAY = { weekday: 'short', day: 'numeric', month: 'short' } as const;
export const DAY_AND_MONTH = { day: 'numeric', month: 'long' } as const;
export const SHORT_DAY = { weekday: 'short', day: 'numeric' } as const;
export const MONTH = { month: 'long', year: 'numeric' } as const;
export const WEEKDAY = { weekday: 'narrow' } as const;

/** The day of a page that was read some time ago, or of the data: the year matters. */
export const PAST_DAY = { day: 'numeric', month: 'long', year: 'numeric' } as const;

/** A Monday, to write the names of the seven days from. */
export const ANY_MONDAY = '2024-01-01';
