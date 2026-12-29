/**
 * How many gems can arrive for a city in one day before somebody has to look at them: more than that is a feast, or one
 * short program (ADR 0021).
 */
export const GEMS_IN_A_DAY = 20;

/** The settings that say where the reports are, and with which key they are read: the job of every night has them. */
export const REPORTS_SETTINGS = {
  account: 'REPORTS_ACCOUNT',
  database: 'REPORTS_DATABASE',
  key: 'REPORTS_KEY',
} as const;

/** Where the database of the api can be asked. */
export const DATABASE_SERVER = 'https://api.cloudflare.com/client/v4/accounts';

/** How many reports come with each answer. */
export const REPORTS_PER_PAGE = 5000;

/**
 * Asks the reports that come after one, in the order they arrived. What somebody wrote in their own words stays in the
 * database: the page of a run is public, and so is what it leaves behind (ADR 0020).
 */
export const REPORTS_QUERY = `
  SELECT day, n, id, kind, city,
    CASE kind WHEN 'missing' THEN json_replace(about, '$.name', '…', '$.street', '…') ELSE about END AS about
  FROM reports
  WHERE (day, n) > (?1, CAST(?2 AS INTEGER))
  ORDER BY day, n
  LIMIT ${REPORTS_PER_PAGE}`;
