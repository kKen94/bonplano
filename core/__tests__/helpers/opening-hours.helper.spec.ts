import { describe, expect, it } from 'vitest';
import { openOn, readOpeningHours } from '../../src/helpers/opening-hours.helper.ts';

/** Two that come back every year, and Easter Monday of one. */
const HOLIDAYS = ['12-25', '01-06', '2027-03-29'];

/** Monday 11 January 2027 is an ordinary day, and so are the ones after it. */
const DAY = {
  Mo: '2027-01-11',
  Tu: '2027-01-12',
  We: '2027-01-13',
  Fr: '2027-01-15',
  Sa: '2027-01-16',
  Su: '2027-01-17',
};

function hoursOn(text: string, date: string): string[] {
  const clock = (minutes: number): string => {
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  };

  return openOn(readOpeningHours(text) ?? [], date, HOLIDAYS).open.map(({ from, to }) => `${clock(from)}-${clock(to)}`);
}

describe('readOpeningHours', () => {
  it.each([
    'by appointment',
    '18:00+',
    'Mo-Fr sunrise-sunset',
    'Mo-Fr 10:00-12:00 "ring the bell"',
    'week 1-10 Mo 10:00-12:00',
    '2026 Dec 24-Jan 06 off',
    'Mo-Fr',
    ' ; ',
    '',
  ])('Given "%s", When it is read, Then nobody knows the hours', text => {
    expect(readOpeningHours(text)).toBeNull();
  });

  it('Given one rule that cannot be read among others, When they are read, Then none is taken for good', () => {
    expect(readOpeningHours('Mo-Fr 10:00-12:00; Sa by appointment')).toBeNull();
  });
});

describe('openOn', () => {
  it.each([
    ['the days in a row', 'Tu-Fr 19:00-23:00', DAY.We, ['19:00-23:00']],
    ['the other days', 'Tu-Fr 19:00-23:00', DAY.Sa, []],
    ['days that go past the end of the week', 'Fr-Mo 19:00-23:00', DAY.Su, ['19:00-23:00']],
    ['days that go past the end of the week', 'Fr-Mo 19:00-23:00', DAY.We, []],
    ['a list of days', 'Mo, We-Sa 08:00-20:30', DAY.We, ['08:00-20:30']],
    ['a list of days', 'Mo, We-Sa 08:00-20:30', DAY.Tu, []],
    ['no day at all', '18:30-23:00', DAY.Tu, ['18:30-23:00']],
    ['lunch and dinner', 'Sa 12:00-15:00, 19:00-23:00', DAY.Sa, ['12:00-15:00', '19:00-23:00']],
    ['an end after midnight', 'Mo-Su 18:00-01:30', DAY.Mo, ['18:00-25:30']],
    ['an end at midnight', 'Mo-Su 18:00-00:00', DAY.Mo, ['18:00-24:00']],
    ['an end at 24:00', 'Mo-Su 18:00-24:00', DAY.Mo, ['18:00-24:00']],
    ['a place that never closes', '24/7', DAY.Mo, ['00:00-48:00']],
    ['an end at the same time as the start', 'Mo-Su 00:00-00:00', DAY.Mo, ['00:00-24:00']],
  ])('Given %s ("%s"), When the day is %s, Then the hours are %j', (_, text, date, expected) => {
    expect(hoursOn(text, date)).toEqual(expected);
  });

  it.each([
    ['a comma before the next days', 'Mo-Fr 08:45-24:00, Sa,Su 09:00-24:00', DAY.Su, ['09:00-24:00']],
    ['a day off after them', 'Mo-Su 12:00-15:00,19:00-24:00; We off', DAY.We, []],
    ['a day off before them', 'Mo off; Tu-Su 12:00-14:30', DAY.Tu, ['12:00-14:30']],
    ['other hours for the same days', 'Tu-Fr 19:00-23:00; Fr, Sa 19:00-23:30', DAY.Fr, ['19:00-23:30']],
    ['more hours for the same days', 'Sa 19:00-23:30; Sa 12:00-14:30', DAY.Sa, ['19:00-23:30', '12:00-14:30']],
    ['more hours for every day', 'Mo-Th 12:30-14:30; 19:30-00:30', DAY.Tu, ['12:30-14:30', '19:30-24:30']],
    [
      'other hours and some more',
      'Mo-Su 12:00-15:00; Sa 10:00-16:00,19:00-23:00',
      DAY.Sa,
      ['10:00-16:00', '19:00-23:00'],
    ],
    ['hours right after them', 'Sa 10:00-12:00; Sa 12:00-14:00', DAY.Sa, ['10:00-12:00', '12:00-14:00']],
    ['hours right before them', 'Sa 12:00-14:00; Sa 10:00-12:00', DAY.Sa, ['12:00-14:00', '10:00-12:00']],
  ])('Given %s ("%s"), When the day is %s, Then the hours are %j', (_, text, date, expected) => {
    expect(hoursOn(text, date)).toEqual(expected);
  });

  it.each([
    ['a month', 'Mo-Su 12:00-14:00; Aug off', '2027-08-31', []],
    ['a month', 'Mo-Su 12:00-14:00; Aug off', '2027-09-01', ['12:00-14:00']],
    ['months with a colon', 'Jul-Aug: Tu, We 08:30-14:00', '2027-07-06', ['08:30-14:00']],
    ['months that go past the end of the year', 'Oct-Mar 09:00-15:00; Apr-Sep 10:00-18:00', DAY.Mo, ['09:00-15:00']],
    [
      'months that go past the end of the year',
      'Oct-Mar 09:00-15:00; Apr-Sep 10:00-18:00',
      '2027-10-05',
      ['09:00-15:00'],
    ],
    [
      'months that go past the end of the year',
      'Oct-Mar 09:00-15:00; Apr-Sep 10:00-18:00',
      '2027-04-06',
      ['10:00-18:00'],
    ],
    ['the first day of the months', 'Oct-Mar 09:00-15:00; Apr-Sep 10:00-18:00', '2027-10-01', ['09:00-15:00']],
    ['the last day of the months', 'Oct-Mar 09:00-15:00; Apr-Sep 10:00-18:00', '2027-03-31', ['09:00-15:00']],
    ['a date', 'Mo-Su 10:00-19:00; Dec 24 10:00-13:00', '2026-12-24', ['10:00-13:00']],
    ['the day before a date', 'Mo-Su 10:00-19:00; Dec 24 10:00-13:00', '2026-12-23', ['10:00-19:00']],
    ['the day after a date', 'Mo-Su 10:00-19:00; Dec 24 10:00-13:00', '2026-12-26', ['10:00-19:00']],
    ['the day before some days', 'Mo-Su 10:00-19:00; Dec 24-26 off', '2027-12-23', ['10:00-19:00']],
    ['the first of some days', 'Mo-Su 10:00-19:00; Dec 24-26 off', '2027-12-24', []],
    ['days of one month', 'Mo-Su 10:00-19:00; Dec 24-26 off', '2027-12-26', []],
    ['days of one month', 'Mo-Su 10:00-19:00; Dec 24-26 off', '2027-12-27', ['10:00-19:00']],
    ['a list of dates', 'Mo-Su 10:00-19:00; Jan 11,May 01 off', DAY.Mo, []],
    ['days of one year', 'Mo-Su 10:00-19:00; 2026 Dec 27-28 off', '2026-12-28', []],
    ['days of one year', 'Mo-Su 10:00-19:00; 2026 Dec 27-28 off', '2027-12-28', ['10:00-19:00']],
    ['days between two years', 'Mo-Su 10:00-19:00; 2026 Dec 27-2027 Jan 12 off', DAY.Tu, []],
    ['days between two years', 'Mo-Su 10:00-19:00; 2026 Dec 27-2027 Jan 12 off', DAY.We, ['10:00-19:00']],
    ['one day of one year', 'Mo-Su 10:00-19:00; 2027 Jan 13 10:00-12:00', DAY.We, ['10:00-12:00']],
  ])('Given %s ("%s"), When the day is %s, Then the hours are %j', (_, text, date, expected) => {
    expect(hoursOn(text, date)).toEqual(expected);
  });

  it.each([
    ['the days of the week alone', 'Mo-Su 10:00-19:00', '2026-12-25', ['10:00-19:00'], true],
    ['no days at all', '10:00-19:00', '2026-12-25', ['10:00-19:00'], true],
    ['the days of the week, some years later,', 'Mo-Su 10:00-19:00', '2031-12-25', ['10:00-19:00'], true],
    ['the days of the week, on a holiday that moves,', 'Mo-Su 10:00-19:00', '2027-03-29', ['10:00-19:00'], true],
    ['the days of the week, on the one when it is closed,', 'Tu-Su 10:00-19:00', '2027-03-29', [], true],
    ['the days of the week, a year after it,', 'Mo-Su 10:00-19:00', '2028-03-29', ['10:00-19:00'], false],
    ['a month', 'Jan Mo-Su 10:00-19:00; Feb-Dec Mo-Su 14:00-19:00', '2027-01-06', ['10:00-19:00'], true],
    ['the holidays of other months', 'Jan We 10:00-12:00; Aug PH 14:00-19:00', '2027-01-06', ['10:00-12:00'], true],
    ['the public holidays', 'Tu-Su,PH 10:00-19:00', '2027-01-06', ['10:00-19:00'], false],
    ['the public holidays closed', 'Tu-Su 10:00-19:00; PH off', '2027-01-06', [], false],
    ['the public holidays alone', 'PH 10:00-12:00', DAY.We, [], false],
    ['a day off that is not about holidays', 'PH 10:00-19:00; We off', '2027-01-06', ['10:00-19:00'], false],
    ['that date', 'Mo-Su 10:00-19:00; Dec 25 14:00-19:00', '2026-12-25', ['14:00-19:00'], false],
    ['that place never closing', '24/7', '2026-12-25', ['00:00-48:00'], false],
  ])(
    'Given hours about %s ("%s"), When %s is a public holiday or not, Then they are %j, in doubt: %s',
    (_, text, date, expected, maybeClosed) => {
      expect(hoursOn(text, date)).toEqual(expected);
      expect(openOn(readOpeningHours(text) ?? [], date, HOLIDAYS).maybeClosed).toBe(maybeClosed);
    },
  );
});
