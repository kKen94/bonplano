import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isDay } from '../../src/helpers/date.helper.ts';

describe('isDay', () => {
  it.each(['2026-12-27', '2028-02-29'])('Given "%s", When it is read, Then it is a day', text => {
    expect(isDay(text)).toBe(true);
  });

  it.each(['2027-02-29', '2027-02-30', '2027-13-01', '2027-1-6', '27/12/2026', 'tomorrow', '', '2026-12-27T10:00'])(
    'Given "%s", When it is read, Then it is not a day',
    text => {
      expect(isDay(text)).toBe(false);
    },
  );
});

describe('addDays', () => {
  it.each([
    ['2026-12-27', 0, '2026-12-27'],
    ['2026-12-31', 1, '2027-01-01'],
    ['2027-03-01', -1, '2027-02-28'],
    ['2026-12-27', 60, '2027-02-25'],
    // Around here the clocks of Europe go forward: that day has 23 hours.
    ['2027-03-27', 1, '2027-03-28'],
    ['2027-03-28', 1, '2027-03-29'],
  ])('Given %s, When %i days are added, Then it is %s', (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

describe('daysBetween', () => {
  it.each([
    ['2026-12-27', '2026-12-27', 0],
    ['2026-12-27', '2027-01-02', 6],
    ['2027-01-02', '2026-12-27', -6],
    ['2027-03-27', '2027-03-29', 2],
    ['2027-10-30', '2027-11-01', 2],
  ])('Given %s and %s, When the days between them are counted, Then they are %i', (from, to, expected) => {
    expect(daysBetween(from, to)).toBe(expected);
  });

  it('Given something that is not a day, When the days are counted, Then there is no number', () => {
    expect(daysBetween('soon', '2026-12-27')).toBeNaN();
  });
});
