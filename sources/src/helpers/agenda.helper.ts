import { addDays } from 'core';
import { AGENDA } from '../constants/agenda.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { AgendaEvent } from '../models/agenda-event.model.ts';
import type { EventRecord } from '../models/event-record.model.ts';
import type { Findings } from '../models/findings.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { readEventPage } from './event-page.helper.ts';
import { toJson } from './json.helper.ts';

/**
 * Reads what the agenda of a city has for some days: its table, and the page of every event.
 *
 * @param table the address of the table.
 * @param first the first day, as "2026-12-27".
 * @param last the last day.
 */
export async function readAgenda(
  { readData, readPage }: Reader,
  table: string,
  { first, last }: { readonly first: string; readonly last: string },
): Promise<Findings<AgendaEvent>> {
  const answer = await readData(tableAddress(table, first, last), {
    days: DAYS_KEPT.data,
    isWhole: text => Array.isArray(toJson(text)),
  });
  const records = JSON.parse(answer.toString('utf8')) as readonly EventRecord[];
  const soon = addDays(first, AGENDA.daysSoon);
  const found: AgendaEvent[] = [];
  const problems: string[] = [];
  let broken = 0;

  for (const record of records) {
    const days = record.start <= soon ? DAYS_KEPT.data : DAYS_KEPT.pages;
    const html = await readPage(record.url, { days }).catch((error: unknown) => {
      broken += 1;

      if (broken > AGENDA.mostBroken) {
        throw error;
      }

      return null;
    });

    if (html === null) {
      problems.push(`${record.title}: its page cannot be read, ${record.url}`);
    } else {
      found.push({ record, page: readEventPage(html) });
    }
  }

  return { found, problems };
}

/** An event of one day has no last day: asking only for the ones that have not ended yet would lose most of them. */
function tableAddress(table: string, first: string, last: string): string {
  const where = `start <= date'${last}' and (end >= date'${first}' or (end is null and start >= date'${first}'))`;

  return `${table}?where=${encodeURIComponent(where)}`;
}
