import { describe, expect, it } from 'vitest';
import { addDays, dayIn, daysBetween, isDay } from '../../src/helpers/date.helper.ts';

describe('daysBetween', () => {
  it.each([
    ['2026-12-27', '2026-12-27', 0],
    ['2026-12-27', '2027-01-02', 6],
    ['2027-01-02', '2026-12-27', -6],
    // The clocks change in between: a day of 23 hours is a day.
    ['2027-03-27', '2027-03-29', 2],
  ])('Given %s and %s, When the days are counted, Then they are %d', (from, to, expected) => {
    expect(daysBetween(from, to)).toBe(expected);
  });

  it('Given something that is not a day, When the days are counted, Then there is no number', () => {
    expect(daysBetween('soon', '2026-12-27')).toBeNaN();
  });
});

describe('isDay', () => {
  it.each([
    ['2026-12-27', true],
    ['2028-02-29', true],
    ['2027-02-29', false],
    ['2026-13-01', false],
    ['27/12/2026', false],
    ['2026-12-27T10:00', false],
    ['', false],
  ])('Given "%s", When it is checked, Then the answer is %s', (text, expected) => {
    expect(isDay(text)).toBe(expected);
  });
});

describe('addDays', () => {
  it.each([
    ['2026-12-27', 0, '2026-12-27'],
    ['2026-12-27', 60, '2027-02-25'],
    ['2027-03-27', 2, '2027-03-29'],
  ])('Given %s, When %d days are added, Then it is %s', (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

describe('dayIn', () => {
  const lateInNewYork = new Date('2026-12-28T04:00:00Z');

  it.each([
    ['America/New_York', '2026-12-27'],
    ['Europe/Rome', '2026-12-28'],
  ])('Given eleven in the evening in New York, When the day is asked in %s, Then it is %s', (timeZone, expected) => {
    expect(dayIn(timeZone, lateInNewYork)).toBe(expected);
  });
});
