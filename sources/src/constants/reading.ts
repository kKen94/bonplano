/** How the program presents itself to whoever it asks: it names nobody. */
export const USER_AGENT = 'trip-planner-prototype/0.1';

/** The server of the map wants to know whose program it is, and where to find who makes it. */
export const MAP_USER_AGENT = 'Bonplano (+https://github.com/kKen94/bonplano)';

/** The milliseconds of a day in Greenwich, where none is longer or shorter. */
export const DAY_MILLISECONDS = 86_400_000;

/** A value of a table, plain or between quotes, and what comes after it: another value, the next row or the end. */
export const TABLE_VALUE = {
  beforeComma: /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g,
  beforeTab: /(?:"((?:[^"]|"")*)"|([^"\t\r\n]*))(\t|\r?\n|$)/g,
} as const;

/** The names that pages give to some signs: "&euro;" is "€". */
export const ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  nbsp: ' ',
  euro: '€',
  pound: '£',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  middot: '·',
  bull: '•',
  deg: '°',
  szlig: 'ß',
  aelig: 'æ',
  oslash: 'ø',
};

/** The accents in the names of the letters: "&egrave;" is an "e" with a "grave". */
export const ENTITY_ACCENTS: Readonly<Record<string, string>> = {
  grave: '\u0300',
  acute: '\u0301',
  circ: '\u0302',
  tilde: '\u0303',
  uml: '\u0308',
  ring: '\u030a',
  cedil: '\u0327',
};

/** How a robots.txt calls the programs that it does not name. */
export const ANY_ROBOT = '*';

/**
 * The names of the programs that read for an AI. Ours asks an AI what a page says, so a site that shuts one of them out
 * does not want ours either.
 */
export const AI_ROBOTS = [
  ANY_ROBOT,
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Google-Extended',
  'PerplexityBot',
  'Applebot-Extended',
] as const;

/** What a server answers when it cannot now, and maybe it can later. Whoever says no in another way is not asked again. */
export const NOT_NOW = [408, 425, 429] as readonly number[];

/**
 * How a site is asked: at most once a second, and when it does not answer with longer pauses, the last one again and
 * again, until the time is over. When the server of the map is busy it refuses about three questions in four, and asks who
 * tries again to wait ten seconds. A site can ask for longer pauses between its pages: when they are longer than
 * `longestDelay`, in seconds, it does not want to be read by programs.
 */
export const POLITENESS = {
  pausesInSeconds: [1, 10, 20, 30],
  minutesInAll: 15,
  patienceInSeconds: 180,
  longestDelay: 30,
} as const;

/**
 * How a site says that who owns its pages reserves them from the programs that take something out of them, beside its
 * robots.txt and what is written in a page: in a header, or in a file for the whole site.
 *
 * @see https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/
 */
export const RESERVED = {
  header: 'tdm-reservation',
  file: '/.well-known/tdmrep.json',
  inFile: /"tdm-reservation"\s*:\s*1\b/,
} as const;

/**
 * For how many days what was read is still good. The open data are for half a day: last night's are old tonight, whatever
 * time it was. The pages of the events are hundreds, and they seldom change. The map of two weeks ago will do, when its
 * server does not answer: few places open or close in the meantime. After the `longest`, whatever it is, it is deleted.
 */
export const DAYS_KEPT = { data: 0.5, pages: 7, mapWhenBusy: 14, longest: 30 } as const;

/**
 * The least part of what a file had that the new one has to have. A night changes a few things in a hundred: when half of
 * them are gone, it is the source that broke, and not the city that emptied.
 */
export const LEAST_KEPT = 0.5;
