import { describe, expect, it } from 'vitest';
import { minutesOfWaiting, schedule } from '../../src/helpers/schedule.helper.ts';
import type { Bar, Dinner, EveningEvent } from '../../src/models/evening-place.model.ts';
import { at, away, bar, concert, dinner, span } from '../fixtures/evening.fixture.ts';

const EIGHT = at('20:00');

interface Choices {
  readonly dinner?: Dinner;
  readonly event?: EveningEvent;
  readonly bar?: Bar;
}

/** The evening as one would say it: "dinner 1200-1290". Null when it cannot be done. */
function tell(choices: Choices, start = EIGHT): string[] | null {
  const stops = schedule(choices.dinner ?? null, { event: choices.event ?? null, bar: choices.bar ?? null }, start);

  return stops?.map(({ place, from, to }) => `${place.id} ${String(from)}-${String(to)}`) ?? null;
}

function said(id: string, from: string, to: string): string {
  return `${id} ${String(at(from))}-${String(at(to))}`;
}

describe('schedule', () => {
  it.each([
    ['restaurant', '21:30'],
    ['pizza', '21:15'],
    ['street-food', '20:40'],
  ] as const)('Given a %s, When dinner is at eight, Then it ends at %s', (kind, end) => {
    expect(tell({ dinner: dinner('dinner', { kind }) })).toEqual([said('dinner', '20:00', end)]);
  });

  it('Given a bar ten minutes away, When dinner is over, Then the drink starts after the walk', () => {
    expect(tell({ dinner: dinner('dinner'), bar: bar('bar', { position: away(10) }) })).toEqual([
      said('dinner', '20:00', '21:30'),
      said('bar', '21:40', '22:55'),
    ]);
  });

  it('Given an evening without a dinner, When there is a bar, Then the drink starts when the evening does', () => {
    expect(tell({ bar: bar('bar') })).toEqual([said('bar', '20:00', '21:15')]);
  });

  it('Given nothing to do, When the evening is put together, Then it has no stops', () => {
    expect(tell({})).toEqual([]);
  });

  describe('Given an event', () => {
    const [before, after] = [span('17:30', '19:45'), span('21:45', '23:00')];

    it.each([
      ['after dinner, with the time to get there', after, 15, ['dinner', 'concert']],
      ['before dinner, with the time to come back', before, 15, ['concert', 'dinner']],
      ['next door, and ends when dinner starts', span('18:00', '20:00'), 0, ['concert', 'dinner']],
      ['after dinner, one minute too soon', after, 16, null],
      ['before dinner, one minute too late', before, 16, null],
      ['that starts during dinner', span('21:00', '22:30'), 0, null],
      ['that ends during dinner', span('19:00', '20:30'), 0, null],
      ['that lasts longer than dinner', span('19:00', '23:00'), 0, null],
      ['at the same time as dinner', span('20:00', '21:30'), 0, null],
    ])('When it is %s, Then it is in the evening or not', (_, time, minutes, expected) => {
      const stops = schedule(
        dinner('dinner'),
        { event: concert('concert', { time, position: away(minutes) }), bar: null },
        EIGHT,
      );

      expect(stops?.map(({ place }) => place.id) ?? null).toEqual(expected);
    });

    it.each([
      [30, true],
      [31, false],
    ])('When it is %d minutes away with plenty of time, Then somebody walks there: %s', (minutes, walks) => {
      const late = concert('concert', { time: span('23:30', '24:30'), position: away(minutes) });

      expect(tell({ dinner: dinner('dinner'), event: late }) !== null).toBe(walks);
    });

    it.each([
      ['19:59', false],
      ['20:00', true],
    ])('When there is no dinner and it starts at %s, Then an evening from eight has it: %s', (from, has) => {
      expect(tell({ event: concert('concert', { time: span(from, '22:00') }) }) !== null).toBe(has);
    });
  });

  describe('Given an event and a drink', () => {
    it('When there is an hour and a half between dinner and the event, Then the drink is between them', () => {
      const event = concert('concert', { time: span('23:00', '24:30') });

      expect(tell({ dinner: dinner('dinner'), event, bar: bar('bar') })).toEqual([
        said('dinner', '20:00', '21:30'),
        said('bar', '21:30', '22:45'),
        said('concert', '23:00', '24:30'),
      ]);
    });

    it.each([
      // From half past nine, with five minutes to get to the bar and five to the concert.
      ['22:25', [said('bar', '21:35', '22:20'), said('concert', '22:25', '23:30')]],
      ['22:24', [said('concert', '22:24', '23:30'), said('bar', '23:35', '24:50')]],
    ])('When the event starts at %s, Then the drink before it lasts 45 minutes at least', (from, expected) => {
      const event = concert('concert', { time: span(from, '23:30') });
      const evening = tell({ dinner: dinner('dinner'), event, bar: bar('bar', { position: away(5) }) });

      expect(evening).toEqual([said('dinner', '20:00', '21:30'), ...expected]);
    });

    it('When the event is before dinner, Then the drink fills the time between the two', () => {
      const event = concert('concert', { time: span('17:00', '18:30') });

      expect(tell({ dinner: dinner('dinner'), event, bar: bar('bar') })).toEqual([
        said('concert', '17:00', '18:30'),
        said('bar', '18:30', '19:45'),
        said('dinner', '20:00', '21:30'),
      ]);
    });

    it('When the event is too far from dinner, Then a bar halfway makes the two walks short enough', () => {
      const event = concert('concert', { time: span('23:30', '24:30'), position: away(40) });
      const halfway = bar('bar', { position: away(20) });

      expect(tell({ dinner: dinner('dinner'), event })).toBeNull();
      expect(tell({ dinner: dinner('dinner'), event, bar: halfway })).toEqual([
        said('dinner', '20:00', '21:30'),
        said('bar', '21:50', '23:05'),
        said('concert', '23:30', '24:30'),
      ]);
    });

    it('When there is no dinner and nothing else decides, Then the drink is after the event', () => {
      expect(tell({ event: concert('concert'), bar: bar('bar') })).toEqual([
        said('concert', '22:00', '23:30'),
        said('bar', '23:30', '24:45'),
      ]);
    });

    it('When there is no dinner and the bar closes early, Then the drink is just before the event', () => {
      const closesAtEleven = bar('bar', { open: [span('18:00', '23:00')] });

      expect(tell({ event: concert('concert'), bar: closesAtEleven })).toEqual([
        said('bar', '20:45', '22:00'),
        said('concert', '22:00', '23:30'),
      ]);
      expect(tell({ event: concert('concert', { time: span('20:50', '22:30') }), bar: closesAtEleven })).toEqual([
        said('bar', '20:00', '20:50'),
        said('concert', '20:50', '22:30'),
      ]);
    });
  });

  it.each([
    ['closes during the drink', [span('18:00', '22:30')], false],
    ['is open only before dinner', [span('17:00', '20:00')], false],
    ['is closed that evening', [], false],
    ['has hours that nobody knows', null, true],
  ])('Given a bar that %s, When it is after dinner, Then the evening can have it: %s', (_, open, expected) => {
    expect(tell({ dinner: dinner('dinner'), bar: bar('bar', { open }) }) !== null).toBe(expected);
  });
});

describe('minutesOfWaiting', () => {
  it.each([
    ['30 minutes after dinner', '22:00', 0, 0],
    ['50 minutes after dinner', '22:20', 0, 20],
    ['50 minutes after dinner, 15 of them to get there', '22:20', 15, 5],
    ['with no time to spare', '21:45', 15, 0],
  ])('Given an event %s, When the waits are counted, Then half an hour is free', (_, from, minutes, expected) => {
    const event = concert('concert', { time: span(from, '24:00'), position: away(minutes) });
    const stops = schedule(dinner('dinner'), { event, bar: null }, EIGHT);

    expect(minutesOfWaiting(stops ?? [])).toBe(expected);
    expect(stops).toHaveLength(2);
  });
});
