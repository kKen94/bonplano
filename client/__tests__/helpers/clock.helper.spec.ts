import { CLOCK_BEAT } from '@/constants/clock';
import { followClock, formatTime, nowIn, readTime, roundTime, thisMinute } from '@/helpers/clock.helper';

/** Ten in the morning in Rome, on a Wednesday. */
const TEN = Date.parse('2027-01-13T09:00:00Z');

describe('the time in a city', () => {
  it.each([
    ['Europe/Rome', TEN, { date: '2027-01-13', minutes: 600 }],
    ['Asia/Tokyo', TEN, { date: '2027-01-13', minutes: 1080 }],
    ['America/New_York', TEN, { date: '2027-01-13', minutes: 240 }],
    // Half an hour after midnight, while in London it is still the day before.
    ['Europe/Rome', Date.parse('2027-01-13T23:30:00Z'), { date: '2027-01-14', minutes: 30 }],
    ['Europe/Rome', Date.parse('2027-01-13T23:00:00Z'), { date: '2027-01-14', minutes: 0 }],
    // In summer it is two hours ahead.
    ['Europe/Rome', Date.parse('2027-07-01T09:00:00Z'), { date: '2027-07-01', minutes: 660 }],
  ])('Given %s, When its clock is read, Then it says the day and the time that it is there', (zone, moment, now) => {
    expect(nowIn(zone, moment)).toEqual(now);
  });
});

describe('the times', () => {
  it.each([
    [0, '00:00'],
    [545, '09:05'],
    [1230, '20:30'],
    [1470, '00:30'],
  ])('Given %i minutes after midnight, When they are written, Then it is %s', (minutes, expected) => {
    expect(formatTime(minutes)).toBe(expected);
  });

  it.each([
    [1303, 1305],
    [1305, 1305],
    [1306, 1310],
  ])('Given %i minutes, When they are rounded, Then they are the next five: %i', (minutes, expected) => {
    expect(roundTime(minutes)).toBe(expected);
  });

  it.each([
    ['20:30', 1230],
    ['00:00', 0],
    ['24:00', null],
    ['20:60', null],
    ['8:30', null],
    ['', null],
    ['at eight', null],
  ])('Given "%s", When it is read, Then it is %s', (text, expected) => {
    expect(readTime(text)).toBe(expected);
  });
});

describe('the clock', () => {
  it('Given some seconds after a minute, When the minute is asked for, Then the seconds are gone', () => {
    jest.useFakeTimers({ now: TEN + 59_999 });

    expect(thisMinute()).toBe(TEN);
  });

  it('Given who follows the clock, When time goes by, Then they are told, until they stop', () => {
    jest.useFakeTimers();
    const listener = jest.fn();
    const stop = followClock(listener);
    jest.advanceTimersByTime(CLOCK_BEAT * 2);
    expect(listener).toHaveBeenCalledTimes(2);

    stop();
    jest.advanceTimersByTime(CLOCK_BEAT * 2);

    expect(listener).toHaveBeenCalledTimes(2);
  });
});
