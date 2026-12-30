import { mkdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { REPORT_CARD_FILE } from '../constants/report-card.ts';
import type { Reader } from '../models/reader.model.ts';
import type { ReportCard } from '../models/report-card.model.ts';
import { showBase } from './base-report.helper.ts';
import { dayIn } from './date.helper.ts';
import { findWorldMap } from './find-world-map.helper.ts';
import { makeBase } from './make-base.helper.ts';
import { findOverture } from './overture.helper.ts';
import { createTeller } from './progress.helper.ts';
import { fillReportCard } from './report-card.helper.ts';

/**
 * Makes the base from the last map and the last list that were published, and judges it.
 *
 * @param data where the file that says how to judge it is.
 * @param folder where the base goes, in `files`: what was there before is taken away.
 * @param write tells what has been done, to whoever is waiting.
 * @returns the page that says how it came out.
 */
export async function writeBase(
  data: URL,
  folder: string,
  reader: Pick<Reader, 'readData'>,
  now: Date,
  write: (text: string) => void,
): Promise<string> {
  const base = join(folder, 'files');
  const work = join(folder, 'work');
  const card = JSON.parse(await readFile(new URL(REPORT_CARD_FILE, data), 'utf8')) as ReportCard;
  const sources = { map: await findWorldMap(reader), overture: await findOverture(reader) };

  await rm(folder, { force: true, recursive: true });
  await mkdir(work, { recursive: true });

  const counts = await makeBase(sources, { base, work }, createTeller(write, work));

  await rm(work, { recursive: true });

  return showBase(sources, counts, await fillReportCard(base, card, dayIn('UTC', now)));
}
