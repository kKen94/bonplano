import { AGENDA_PAGE, SHOW_TIMES } from '../constants.ts';
import type { StartTime } from '../models/event-page.model.ts';
import { addDays } from './date.helper.ts';

/**
 * Reads from the words of a page when a show is on. The agenda lists the hours of what lasts one evening; of what is on
 * for some days it knows only the first and the last one, and the hours are in the text, as each theatre writes them.
 *
 * @param text the words of the page.
 * @param first the first day of the show, as "2027-05-07": another date in the text is about something else.
 * @param last the last day.
 */
export function readShowTimes(
  text: string,
  { first, last }: { readonly first: string; readonly last: string },
): readonly StartTime[] {
  const words = simplify(text);
  const found = Array.from(words.matchAll(SHOW_TIMES.days));
  const starts = found.flatMap((match, index) => {
    const after = words.slice(match.index + match[0].length, found[index + 1]?.index);
    const hours = readHours(after);

    return daysOf(match, { first, last }).flatMap(date => {
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();

      return hours.filter(({ weekdays }) => weekdays.includes(weekday)).map(({ from }) => ({ date, from }));
    });
  });
  const once = new Map(starts.map(start => [`${start.date} ${start.from}`, start]));

  return [...once.values()].sort((a, b) => a.date.localeCompare(b.date) || a.from - b.from);
}

/** Without capital letters nor accents, on one line, and with every date in words. */
function simplify(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('ì', 'i')
    .replaceAll(SHOW_TIMES.dateInNumbers, (_, day: string, month: string, year: string) => {
      return ` ${Number(day)} ${AGENDA_PAGE.months[Number(month) - 1] ?? ''} ${year} `;
    })
    .replaceAll(SHOW_TIMES.hourSign, 'ore ')
    .replaceAll(/\s+/g, ' ');
}

/** The days that some words are about, among the ones of the show. */
function daysOf(
  [, from, fromMonth, link, day = '', month = '', year]: RegExpExecArray,
  { first, last }: { readonly first: string; readonly last: string },
): readonly string[] {
  const toDate = (number: string, name: string): string => {
    const rest = `${String(AGENDA_PAGE.months.indexOf(name) + 1).padStart(2, '0')}-${number.padStart(2, '0')}`;
    const written = `${year ?? first.slice(0, 4)}-${rest}`;

    // Whoever leaves out the year in December may speak of January.
    return year === undefined && written < first ? `${last.slice(0, 4)}-${rest}` : written;
  };
  const start = toDate(from ?? day, fromMonth ?? month);
  const end = toDate(day, month);
  const days: string[] = [];

  for (let date = first; date <= last; date = addDays(date, 1)) {
    if (link === 'e' ? date === start || date === end : start <= date && date <= end) {
      days.push(date);
    }
  }

  return days;
}

/** The hours that come right after some days, each with the days of the week it is for. */
function readHours(text: string): readonly { readonly from: number; readonly weekdays: readonly number[] }[] {
  const hours: { from: number; weekdays: readonly number[] }[] = [];
  const pattern = new RegExp(SHOW_TIMES.hours);

  for (let match = pattern.exec(text); match !== null; match = pattern.exec(text)) {
    const [, who, times = ''] = match;
    const weekdays = SHOW_TIMES.weekdays
      .map((_, weekday) => weekday)
      .filter(weekday => {
        return who === undefined || (SHOW_TIMES.groups[who] ?? [SHOW_TIMES.weekdays.indexOf(who)]).includes(weekday);
      });

    for (const [, hour, minute = 0] of times.matchAll(SHOW_TIMES.time)) {
      hours.push({ from: Number(hour) * 60 + Number(minute), weekdays });
    }
  }

  return hours;
}
