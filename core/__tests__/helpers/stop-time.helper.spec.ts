import { describe, expect, it } from 'vitest';
import { exactly, roundUp, startOf } from '../../src/helpers/stop-time.helper.ts';
import type { TimeSpan } from '../../src/models/time-span.model.ts';
import { at, concert, span } from '../fixtures/evening.fixture.ts';
import { choice, visit } from '../fixtures/trip.fixture.ts';

const AFTERNOON = { earliest: at('14:30'), usual: at('15:30'), latest: at('17:30') };

/** When an hour and a half in a museum starts, in the afternoon. */
function startWith(open: readonly TimeSpan[] | null, ready = '14:00', until = '26:00'): number | null {
  const museum = choice('afternoon', visit('museum', { open }), { minutes: 90 });

  return startOf(museum, AFTERNOON, at(ready), at(until));
}

describe('startOf', () => {
  it.each([
    ['is open all day', [span('9:00', '20:00')], '15:30'],
    ['has hours that nobody knows', null, '15:30'],
    ['opens later than usual', [span('16:10', '20:00')], '16:10'],
    ['opens at a time nobody uses', [span('16:12', '20:00')], '16:15'],
    ['closes so soon that it takes an earlier start', [span('9:00', '16:20')], '14:50'],
    ['closes at a time nobody uses', [span('9:00', '16:24')], '14:50'],
    ['closes too soon', [span('9:00', '15:59')], null],
    ['opens too late', [span('17:31', '20:00')], null],
    ['is open for less than it takes', [span('15:00', '16:29')], null],
    ['is closed that day', [], null],
    // From 14:35 it is 55 minutes too soon, and from 16:30 an hour too late.
    ['closes for a while, and is nearer before', [span('9:00', '16:05'), span('16:30', '20:00')], '14:35'],
    ['closes for a while, and is nearer after', [span('9:00', '16:05'), span('16:20', '20:00')], '16:20'],
    ['is as far from the usual time before and after', [span('9:00', '16:00'), span('16:30', '20:00')], '14:30'],
  ])('Given a museum that %s, When a visit is planned, Then it starts at: %s', (_, open, expected) => {
    expect(startWith(open)).toBe(expected && at(expected));
  });

  it.each([
    ['at three', '15:00', '26:00', '15:30'],
    ['at a quarter to four', '15:45', '26:00', '15:45'],
    ['at seven past four', '16:07', '26:00', '16:10'],
    ['after the afternoon', '17:31', '26:00', null],
    ['at two, and has to leave at half past four', '14:00', '16:30', '15:00'],
    ['at two, and has to leave at four', '14:00', '16:00', '14:30'],
    ['at two, and has to leave before four', '14:00', '15:59', null],
  ])('Given somebody who can be there %s, When a visit is planned, Then it starts then or not', (...given) => {
    const [, ready, until, expected] = given;

    expect(startWith([span('9:00', '20:00')], ready, until)).toBe(expected && at(expected));
    expect(startWith(null, ready, until)).toBe(expected && at(expected));
  });

  it.each([
    ['just in time', '21:00', '23:30', '21:00'],
    ['a minute late', '21:01', '23:30', null],
    ['in time, and has to leave a minute before the end', '21:00', '22:29', null],
    ['in time, and has to leave at the end', '21:00', '22:30', '21:00'],
  ])(
    'Given a concert at nine and somebody who is there %s, When it is planned, Then it starts at nine or not',
    (...given) => {
      const [, ready, until, expected] = given;
      const evening = choice('evening', concert('concert', { time: span('21:00', '22:30') }));

      // An event starts when it does, whenever people usually go out.
      expect(startOf(evening, AFTERNOON, at(ready), at(until))).toBe(expected && at(expected));
    },
  );
});

describe('exactly', () => {
  it('Given somebody who wants dinner at nine, When a place opens at five past, Then it is no use', () => {
    const dinnerWith = (open: TimeSpan): number | null =>
      startOf(choice('dinner', visit('place', { open: [open] })), exactly(at('21:00')), at('19:00'), at('26:00'));

    expect(dinnerWith(span('21:00', '23:00'))).toBe(at('21:00'));
    expect(dinnerWith(span('21:05', '23:00'))).toBeNull();
    expect(dinnerWith(span('19:00', '21:55'))).toBeNull();
  });
});

describe('roundUp', () => {
  it.each([
    [600, 600],
    [601, 605],
    [604.5, 605],
  ])('Given %d minutes, When they are rounded up, Then they are %d', (minutes, expected) => {
    expect(roundUp(minutes)).toBe(expected);
  });
});
