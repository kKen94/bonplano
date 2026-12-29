import { REPORT_DAYS, addDays, readReport } from 'core';
import { POLITENESS } from '../constants/reading.ts';
import { DATABASE_SERVER, REPORTS_PER_PAGE, REPORTS_QUERY, REPORTS_SETTINGS } from '../constants/reports.ts';
import type { Attempt } from '../models/attempt.model.ts';
import type { ReceivedReport } from '../models/received-report.model.ts';
import type { ReportRow } from '../models/report-row.model.ts';
import type { ReportsDatabase } from '../models/reports-database.model.ts';
import { askAgain, isWorthAgain } from './ask-again.helper.ts';

/**
 * Looks in the settings for the database of the reports.
 *
 * @returns null when none of them is there, as on the machine of who has no key: then the files are made without reports.
 * @throws when only some of them are: without reports, the gems would go away and nobody would know why.
 */
export function findDatabase(settings: Readonly<Record<string, string | undefined>>): ReportsDatabase | null {
  const valueOf = (name: string): string => settings[name]?.trim() ?? '';
  const names = Object.values(REPORTS_SETTINGS);
  const absent = names.filter(name => valueOf(name) === '');

  if (absent.length === names.length) {
    return null;
  }

  if (absent.length > 0) {
    throw new Error(`The reports cannot be read without ${absent.join(' and ')}.`);
  }

  const { account, database, key } = REPORTS_SETTINGS;

  return { account: valueOf(account), database: valueOf(database), key: valueOf(key) };
}

/**
 * Reads what people reported, for every city. Nothing of it is written on the disk: whoever opens a pull request can read
 * what a job of GitHub keeps for the next one.
 *
 * @param today the day it is, in Greenwich.
 * @returns the reports in the order they arrived, without the ones that should not be there any more.
 */
export async function askReports(database: ReportsDatabase, today: string): Promise<readonly ReceivedReport[]> {
  const received: ReceivedReport[] = [];
  let rows: readonly ReportRow[] = [];

  do {
    const { day = '', n = 0 } = rows.at(-1) ?? {};

    rows = await askAgain('The reports', () => askPage(database, [day, n.toString()]));
    received.push(...rows.flatMap(row => toReport(row, today)));
  } while (rows.length === REPORTS_PER_PAGE);

  return received;
}

async function askPage(
  { account, database, key }: ReportsDatabase,
  params: readonly string[],
): Promise<Attempt<readonly ReportRow[]>> {
  const response = await fetch(`${DATABASE_SERVER}/${account}/d1/database/${database}/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql: REPORTS_QUERY, params }),
    signal: AbortSignal.timeout(POLITENESS.patienceInSeconds * 1000),
  });

  if (!response.ok) {
    return { problem: `it answers ${response.status}`, isWorthAgain: isWorthAgain(response.status) };
  }

  const { result } = (await response.json()) as { readonly result?: readonly { readonly results?: ReportRow[] }[] };
  const rows = result?.[0]?.results;

  return rows === undefined ? { problem: 'its answer is not whole', isWorthAgain: true } : { answer: rows };
}

/** Reads it again as if it came from anybody: what the api lets in can change, and what is there stays for two years. */
function toReport({ about, city, day, id, kind }: ReportRow, today: string): readonly ReceivedReport[] {
  const report = readReport({ ...(JSON.parse(about) as object), id, kind, city }, day);

  return report === null || day < addDays(today, -REPORT_DAYS[report.kind]) ? [] : [{ day, report }];
}
