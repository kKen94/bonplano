import { LONG_DAY, MONTH, SHORT_DAY } from '@/constants/date-formats';
import { addMonths, daysFrom, formatDay, monthOf, weekdayOf, weeksOf } from '@/helpers/calendar.helper';

describe('the days', () => {
  it('Given the end of a month, When some days in a row are asked for, Then they go on in the next one', () => {
    expect(daysFrom('2027-01-30', 3)).toEqual(['2027-01-30', '2027-01-31', '2027-02-01']);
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
