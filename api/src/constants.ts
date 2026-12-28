/** The most bytes that a report can be: the longest one, in any alphabet, is less than half of them. */
export const MOST_BYTES = 2000;

/**
 * The most reports of a day, in all. Beyond the free limit of a day the database refuses to write (ADR 0004): this one
 * comes long before, so that a program that sends nonsense does not fill it.
 */
export const MOST_IN_A_DAY = 1000;

/** How long whoever sends too much has to wait, in seconds: as in cloudflare.config.ts. */
export const SECONDS_TO_WAIT = 60;

/**
 * Keeps a report as the next of its day, when there is still a place. The last number of the day says how many there
 * are, and only that row is read: with a count, or with "max", a program that sends nonsense would use up what can be
 * read in a day for free. The same report sent twice is not written again.
 */
export const KEEP_REPORT = `
  INSERT INTO reports (day, n, id, kind, city, about)
  SELECT ?1, today.last + 1, ?2, ?3, ?4, ?5
  FROM (SELECT coalesce((SELECT n FROM reports WHERE day = ?1 ORDER BY n DESC LIMIT 1), 0) AS last) AS today
  WHERE today.last < ?6
  ON CONFLICT (id) DO NOTHING`;
