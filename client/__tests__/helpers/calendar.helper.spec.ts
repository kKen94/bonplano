import { LONG_DAY, MONTH, SHORT_DAY } from '@/constants/date-formats';
import {
  addDays,
  addMonths,
  daysBetween,
  daysFrom,
  formatDay,
  isDay,
  monthOf,
  weekdayOf,
  weeksOf,
} from '@/helpers/calendar.helper';

describe('the days', () => {
  it.each(['2027-01-16', '2028-02-29'])('Given %s, When it is read, Then it is a day', text => {
    expect(isDay(text)).toBe(true);
  });

  it.each(['2027-02-30', '2027-02-29', '2027-13-01', '2027-1-6', 'tomorrow', '', '2027-01-16T10:00'])(
    'Given "%s", When it is read, Then it is not a day',
    text => {
      expect(isDay(text)).toBe(false);
    },
  );

  it.each([
    ['2026-12-31', 1, '2027-01-01'],
    ['2027-03-01', -1, '2027-02-28'],
    // Around here the clocks of Europe go forward: that day has 23 hours.
    ['2027-03-27', 1, '2027-03-28'],
    ['2027-03-28', 1, '2027-03-29'],
  ])('Given %s, When %i days are added, Then it is %s', (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });

  it('Given the end of a month, When some days in a row are asked for, Then they go on in the next one', () => {
    expect(daysFrom('2027-01-30', 3)).toEqual(['2027-01-30', '2027-01-31', '2027-02-01']);
  });

  it.each([
    ['2027-03-27', '2027-03-29', 2],
    ['2027-10-30', '2027-11-01', 2],
    ['2027-01-03', '2027-01-01', -2],
    ['2027-01-03', '2027-01-03', 0],
  ])('Given %s and %s, When the days between them are counted, Then they are %i', (from, to, expected) => {
    expect(daysBetween(from, to)).toBe(expected);
  });

  it('Given a Monday and a Sunday, When their place in the week is asked for, Then it is the first and the last', () => {
    expect([weekdayOf('2027-01-18'), weekdayOf('2027-01-17')]).toEqual([1, 7]);
  });
});

describe('the months', () => {
  it('Given a day, When its month is asked for, Then it is without the day', () => {
    expect(monthOf('2027-01-16')).toBe('2027-01');
  });

  it.each([
    ['2026-12', 1, '2027-01'],
    ['2027-01', -1, '2026-12'],
  ])('Given %s, When %i months are added, Then it is %s', (month, months, expected) => {
    expect(addMonths(month, months)).toBe(expected);
  });

  it('Given a month that begins on a Friday, When it is laid out, Then its first week has four empty places', () => {
    const weeks = weeksOf('2027-01');

    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(weeks[4]?.[6]).toBe('2027-01-31');
  });

  it('Given a month of four whole weeks, When it is laid out, Then it has no empty place', () => {
    const weeks = weeksOf('2027-02');

    expect(weeks).toHaveLength(4);
    expect(weeks.flat()).toEqual(daysFrom('2027-02-01', 28));
  });
});

describe('a day in words', () => {
  it.each([
    ['en', LONG_DAY, 'Saturday, January 16'],
    ['it', LONG_DAY, 'sabato 16 gennaio'],
    ['it', SHORT_DAY, 'sab 16'],
    ['it', MONTH, 'gennaio 2027'],
  ])('Given the language "%s", When a day is written, Then it is as people there do', (language, parts, expected) => {
    expect(formatDay('2027-01-16', language, parts)).toBe(expected);
  });
});
