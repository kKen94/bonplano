import { ALWAYS_OPEN, CLOSED, DAY_MINUTES, MONTHS, OPENING_PATTERNS, WEEKDAYS } from '../constants.ts';
import type { DayHours } from '../models/day-hours.model.ts';
import type { DateRange, OpeningRule } from '../models/opening-rule.model.ts';
import type { TimeSpan } from '../models/time-span.model.ts';

/**
 * Reads opening hours written the way OpenStreetMap writes them: "Tu-Fr 19:00-23:00; Sa 12:00-15:00,19:00-23:00;
 * Dec 25 off". It knows days, months, dates, public holidays and hours, not the whole of that language: what it cannot
 * read is unknown, and never half read.
 *
 * @see https://wiki.openstreetmap.org/wiki/Key:opening_hours/specification
 *
 * @param text the hours.
 * @returns the rules in their order, or null when some of the text cannot be read.
 */
export function readOpeningHours(text: string): readonly OpeningRule[] | null {
  const rules = text
    // "Mo-Fr 08:00-20:00, Sa 09:00-13:00" is two rules.
    .replaceAll(OPENING_PATTERNS.nextRule, '$1;')
    .split(';')
    .map(rule => rule.trim())
    .filter(rule => rule !== '')
    .map(readRule);

  const read = rules.filter(rule => rule !== null);

  return read.length === 0 || read.length < rules.length ? null : read;
}

/** Tells whether a day is one of the public holidays: each is "12-25" when it comes back every year, or "2027-03-29". */
export function isHoliday(date: string, holidays: readonly string[]): boolean {
  return holidays.some(holiday => date.endsWith(holiday));
}

/**
 * Tells when a place is open on one day.
 *
 * @param rules its opening hours.
 * @param date the day, as "2026-12-27".
 * @param holidays the public holidays there. On such a day what counts is what the rules say about holidays, or about that
 *   date. When they say nothing, the hours of the week do not tell whether a trattoria is open on Christmas day: it has
 *   them, and it may be closed.
 */
export function openOn(
  rules: readonly OpeningRule[],
  date: string,
  holidays: readonly string[],
): DayHours & { readonly open: readonly TimeSpan[] } {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const inSeason = rules.filter(({ dates }) => dates.length === 0 || dates.some(range => isWithin(date, range)));
  const aboutHolidays = isHoliday(date, holidays) ? inSeason.filter(isAboutHolidays) : [];

  return aboutHolidays.length > 0
    ? { open: spansOf(aboutHolidays), maybeClosed: false }
    : {
        open: spansOf(inSeason.filter(rule => isAboutWeekday(rule, weekday))),
        maybeClosed: isHoliday(date, holidays),
      };
}

/** The stretches of the day, in minutes after midnight, that some rules come to when they are read one after the other. */
function spansOf(rules: readonly OpeningRule[]): readonly TimeSpan[] {
  return rules.reduce<readonly TimeSpan[]>((open, { dates, spans }) => {
    // "12:30-14:30; 19:30-23:00" is lunch and dinner. A date, or a day off, takes the place of all that comes before.
    const kept = dates.length > 0 || spans.length === 0 ? [] : open.filter(span => !spans.some(isAcross(span)));

    return [...kept, ...spans];
  }, []);
}

/** "PH 10:00-12:00", and "Dec 25 14:00-19:00" when it is that day. */
function isAboutHolidays({ dates, holidays, weekdays }: OpeningRule): boolean {
  return holidays || (weekdays.length === 0 && dates.length > 0);
}

function isAboutWeekday({ holidays, weekdays }: OpeningRule, weekday: number): boolean {
  return weekdays.length === 0 ? !holidays : weekdays.includes(weekday);
}

function readRule(rule: string): OpeningRule | null {
  if (rule === ALWAYS_OPEN) {
    return {
      dates: [],
      weekdays: WEEKDAYS.map((_, day) => day),
      holidays: true,
      spans: [{ from: 0, to: 2 * DAY_MINUTES }],
    };
  }

  const { dates, days, hours } = OPENING_PATTERNS.rule.exec(rule)?.groups ?? {};

  if (hours === undefined) {
    return null;
  }

  return {
    dates: listOf(dates).map(readDates),
    weekdays: listOf(days).flatMap(readWeekdays),
    holidays: listOf(days).includes('PH'),
    spans: CLOSED.some(word => word === hours) ? [] : listOf(hours).map(readSpan),
  };
}

function listOf(text: string | undefined): string[] {
  return text?.split(',').map(part => part.trim()) ?? [];
}

function readDates(text: string): DateRange {
  const [first = '', last = first] = text.split('-');
  // "Dec 24-26" says the month once.
  const end = /^\d+$/.test(last) ? first.replace(/\d+$/, last) : last;

  return { from: readDate(first, '01'), to: readDate(end, '31') };
}

/** "Dec 24", "2026 Dec 24", or "Dec" alone, which is the whole month. */
function readDate(text: string, otherwise: string): string {
  const [day = otherwise, month = '', year] = text.split(' ').reverse();

  return MONTHS.some(name => name === day)
    ? readDate(`${text} ${otherwise}`, otherwise)
    : [year, String(MONTHS.findIndex(name => name === month) + 1), day]
        .filter(part => part !== undefined)
        .map(part => part.padStart(2, '0'))
        .join('-');
}

/** "Mo", "Tu-Fr", and "Fr-Mo", which goes past the end of the week. The public holidays are not a day of the week. */
function readWeekdays(text: string): readonly number[] {
  if (text === 'PH') {
    return [];
  }

  const [from = 0, to = from] = text.split('-').map(name => WEEKDAYS.findIndex(day => day === name));
  const days = (to - from + WEEKDAYS.length) % WEEKDAYS.length;

  return Array.from({ length: days + 1 }, (_, index) => (from + index) % WEEKDAYS.length);
}

/** "19:00-01:00" ends the day after: one in the morning is 25:00. */
function readSpan(text: string): TimeSpan {
  const [from = 0, to = 0] = text.split('-').map(time => {
    const [hours = 0, minutes = 0] = time.split(':').map(Number);

    return hours * 60 + minutes;
  });

  return { from, to: to > from ? to : to + DAY_MINUTES };
}

function isWithin(date: string, { from, to }: DateRange): boolean {
  const day = date.slice(-from.length);

  return from <= to ? from <= day && day <= to : from <= day || day <= to;
}

function isAcross(span: TimeSpan): (other: TimeSpan) => boolean {
  return other => span.from < other.to && other.from < span.to;
}
