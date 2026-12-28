import type { Report } from 'core';
import { KEEP_REPORT, MOST_IN_A_DAY } from '../constants.ts';

/**
 * Keeps a report, once however many times it is sent.
 *
 * @param today the day it arrived, in Greenwich.
 * @returns whether it is there, or false when the day is full.
 */
export async function keepReport(
  database: D1Database,
  { city, id, kind, ...about }: Report,
  today: string,
): Promise<boolean> {
  const { meta } = await database
    .prepare(KEEP_REPORT)
    .bind(today, id, kind, city, JSON.stringify(about), MOST_IN_A_DAY)
    .run();

  if (meta.changes > 0) {
    return true;
  }

  // Nothing was written: either there is no place left today, or the phone did not hear the answer the first time.
  return (await database.prepare('SELECT 1 FROM reports WHERE id = ?1').bind(id).first()) !== null;
}
