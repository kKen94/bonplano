import { REPORT_DAYS, addDays } from 'core';

/** Deletes the reports that are too old (ADR 0020). */
export async function forgetReports(database: D1Database, today: string): Promise<void> {
  const forget = database.prepare('DELETE FROM reports WHERE day < ?1 AND kind = ?2');

  await database.batch(Object.entries(REPORT_DAYS).map(([kind, days]) => forget.bind(addDays(today, -days), kind)));
}
