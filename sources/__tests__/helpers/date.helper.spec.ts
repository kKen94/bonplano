import { describe, expect, it } from 'vitest';
import { dayIn } from '../../src/helpers/date.helper.ts';

describe('dayIn', () => {
  const lateInNewYork = new Date('2026-12-28T04:00:00Z');

  it.each([
    ['America/New_York', '2026-12-27'],
    ['Europe/Rome', '2026-12-28'],
  ])('Given eleven in the evening in New York, When the day is asked in %s, Then it is %s', (timeZone, expected) => {
    expect(dayIn(timeZone, lateInNewYork)).toBe(expected);
  });
});
