import { describe, expect, it } from 'vitest';
import { readShowTimes } from '../../src/helpers/show-times.helper.ts';

/** From a Friday to the Sunday of the week after. */
const DAYS = { first: '2027-05-07', last: '2027-05-16' };

/** What a page says, each start as "05-07 21:00". */
function startsIn(text: string, days = DAYS): string[] {
  return readShowTimes(text, days).map(({ date, from }) => {
    const clock = [Math.floor(from / 60), from % 60].map(part => part.toString().padStart(2, '0'));

    return `${date.slice(5)} ${clock.join(':')}`;
  });
}

describe('readShowTimes', () => {
  it.each([
    [
      'a day on each line',
      'Venerdì 7 Maggio 2027 | ore 21\nSabato 8 Maggio 2027 | ore 20.30',
      ['05-07 21:00', '05-08 20:30'],
    ],
    ['days in numbers', 'Repliche\n08/05/2027 h 19:00\n09/05/2027h16:00', ['05-08 19:00', '05-09 16:00']],
    ['two days together', 'Venerdì 7 e sabato 8 maggio 2027 - ore 21.00', ['05-07 21:00', '05-08 21:00']],
    ['two days that are not in a row', '7 e 9 maggio 2027 - ore 21.00', ['05-07 21:00', '05-09 21:00']],
    ['days in a row', 'Dall’8 al 10 maggio 2027, ore 21.00', ['05-08 21:00', '05-09 21:00', '05-10 21:00']],
    [
      'days in a row by their names',
      'Da mercoledì 12 a venerdì 14 maggio 2027, ore 21',
      ['05-12 21:00', '05-13 21:00', '05-14 21:00'],
    ],
    ['days in a row in numbers', 'Dal 08/05/2027 al 09/05/2027 h 20:30', ['05-08 20:30', '05-09 20:30']],
    [
      'working days and holidays',
      'Dal 7 al 9 maggio 2027 - feriali ore 21.00 - festivi ore 17.30',
      ['05-07 21:00', '05-08 21:00', '05-09 17:30'],
    ],
    [
      'the days of the week',
      'Dal 8 al 9 maggio 2027 sabato ore 20.30 domenica ore 16.00',
      ['05-08 20:30', '05-09 16:00'],
    ],
    [
      'two shows in a day',
      'Dal 7 al 9 maggio 2027 venerdì 7 ore 21.00 sabato 8 ore 16.00 e 21.00 domenica 9 ore 16.30',
      ['05-07 21:00', '05-08 16:00', '05-08 21:00', '05-09 16:30'],
    ],
    ['two shows in a day, with a sign', '8 maggio 2027 ore 16.00 + ore 21.00', ['05-08 16:00', '05-08 21:00']],
    ['when it starts and when it ends', '8 maggio 2027 ore 15-17', ['05-08 15:00']],
  ])('Given a page that says %s ("%s"), When it is read, Then the show is on %j', (_, text, expected) => {
    expect(startsIn(text)).toEqual(expected);
  });

  it.each([
    ['a day without an hour', 'Dal 7 al 9 maggio 2027 al Teatro Duse'],
    ['an hour that is about something else', '8 maggio 2027. Durata: 2 ore'],
    ['another show', 'Il 20 maggio 2027, ore 21.00, un altro spettacolo'],
    ['last year', 'Debutto l’8 maggio 2026, ore 21.00'],
    ['a month that does not exist', '08/13/2027 h 19:00'],
    ['nothing', ''],
  ])('Given a page that says %s ("%s"), When it is read, Then nobody knows when the show is on', (_, text) => {
    expect(startsIn(text)).toEqual([]);
  });

  it('Given the same start twice, When it is read, Then it is there once, and all are in their order', () => {
    const text =
      '9 maggio 2027 ore 21 | 8 maggio 2027 ore 21 | domenica 9 maggio 2027, ore 16.00 | 9 maggio 2027 ore 21';

    expect(startsIn(text)).toEqual(['05-08 21:00', '05-09 16:00', '05-09 21:00']);
  });

  it('Given days without their year, When a show goes past the end of one, Then each is in its own', () => {
    const days = { first: '2026-12-30', last: '2027-01-02' };

    expect(readShowTimes('30 dicembre ore 21 | 2 gennaio ore 17', days)).toEqual([
      { date: '2026-12-30', from: 1260 },
      { date: '2027-01-02', from: 1020 },
    ]);
  });

  it('Given days in a row across two months, When they are read, Then none is missing', () => {
    const days = { first: '2027-01-30', last: '2027-02-02' };

    expect(readShowTimes('Dal 30 gennaio al 2 febbraio 2027, ore 21.00', days).map(({ date }) => date)).toEqual([
      '2027-01-30',
      '2027-01-31',
      '2027-02-01',
      '2027-02-02',
    ]);
  });
});
