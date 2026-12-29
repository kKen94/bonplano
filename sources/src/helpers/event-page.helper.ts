import { AGENDA_PAGE } from '../constants/agenda.ts';
import type { EventPage, StartTime } from '../models/event-page.model.ts';

/**
 * Reads the page of an event of the agenda of Bologna: the table that the city publishes has the days and the place,
 * and the page has the hours and the price.
 *
 * @param html the page.
 */
export function readEventPage(html: string): EventPage {
  const [text = ''] = toText(html).split(AGENDA_PAGE.after, 1);
  const sections = readSections(text.split('\n'));

  return {
    isOff: AGENDA_PAGE.off.test(AGENDA_PAGE.heading.exec(html)?.[1] ?? ''),
    starts: readStarts(text),
    price: readPrice(text),
    isPaid: isPaid(text),
    venue: sections.get(AGENDA_PAGE.sections.where)?.[0]?.replace(/^@\s*/, '') ?? null,
    labels: sections.get(AGENDA_PAGE.sections.labels) ?? [],
    series: sections.get(AGENDA_PAGE.sections.series) ?? [],
    text,
  };
}

/** The words of a page, with every block on a line of its own. The day and the hour are in its header: it stays. */
function toText(html: string): string {
  return html
    .replaceAll(/<(script|style|svg|head)\b.*?<\/\1>/gis, ' ')
    .replaceAll(/<\/?(?:p|div|li|h\d|br|tr|td|section|ul|dt|dd|header|span)\b[^>]*>/gi, '\n')
    .replaceAll(/<[^>]+>/g, ' ')
    .replaceAll(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => readEntity(name.toLowerCase()) ?? entity)
    .split('\n')
    .map(line => line.replaceAll(/\s+/g, ' ').trim())
    .filter(line => line !== '')
    .join('\n');
}

function readEntity(name: string): string | undefined {
  if (name.startsWith('#')) {
    return String.fromCodePoint(name.startsWith('#x') ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
  }

  return AGENDA_PAGE.entities[name];
}

/** The lines under each title. */
function readSections(lines: readonly string[]): ReadonlyMap<string, readonly string[]> {
  const sections = new Map<string, string[]>();
  let current: string[] = [];

  for (const line of lines) {
    if (AGENDA_PAGE.titles.includes(line)) {
      current = [];
      sections.set(line, current);
    } else {
      current.push(line);
    }
  }

  return sections;
}

function readStarts(text: string): readonly StartTime[] {
  const starts = Array.from(text.matchAll(AGENDA_PAGE.start), ([, day = '', month = '', year = '', hour, minute]) => {
    const date = `${year}-${String(AGENDA_PAGE.months.indexOf(month) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`;

    return { date, from: Number(hour) * 60 + Number(minute) };
  });
  // The next day is both at the top of the page and in the list of all of them.
  const once = new Map(starts.map(start => [`${start.date} ${start.from}`, start]));

  return [...once.values()].sort((a, b) => a.date.localeCompare(b.date) || a.from - b.from);
}

function isPaid(text: string): boolean {
  return text.split('\n').includes(AGENDA_PAGE.paid);
}

function readPrice(text: string): number | null {
  const lines = text.split('\n');

  if (lines.includes(AGENDA_PAGE.free) && !isPaid(text)) {
    return 0;
  }

  const full = lines.flatMap(readFullPrices);

  // A theatre writes a price for each kind of seat: the plan is for the cheapest one that anybody can buy.
  return full.length === 0 ? null : Math.min(...full);
}

/** The prices of a line that are for everybody: not the one of who has a card, or is under 26. */
function readFullPrices(line: string): readonly number[] {
  const prices: number[] = [];
  let before = '';
  let last = 0;

  for (const match of line.matchAll(AGENDA_PAGE.price)) {
    const [written, afterSign, beforeSign = ''] = match;
    const between = line.slice(last, match.index);

    // "7 euro, ridotto 5 euro e 2 euro": a price with no words of its own is of the same kind as the one before.
    before = AGENDA_PAGE.word.test(between) ? between : before;
    last = match.index + written.length;

    const [after = ''] = line.slice(last).split(AGENDA_PAGE.nextPrice, 1);
    const amount = Number((afterSign ?? beforeSign).replace(',', '.'));
    const isForAll = !AGENDA_PAGE.notForAll.test(before) && !AGENDA_PAGE.notForAll.test(after);

    if (isForAll && amount >= AGENDA_PAGE.prices.from && amount <= AGENDA_PAGE.prices.to) {
      prices.push(amount);
    }
  }

  return prices;
}
