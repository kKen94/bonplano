import { describe, expect, it } from 'vitest';
import { choicesFor } from '../../src/helpers/trip-choices.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayChoice } from '../../src/models/trip-choices.model.ts';
import type { DayOffer } from '../../src/models/trip-offer.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { at, away, bar, charge, concert, dinner, rate, span, stay } from '../fixtures/evening.fixture.ts';
import { ALL_PARTS, breakfast, dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATE = '2026-10-10';

/** What there is for one part of a day. */
function choicesOf(part: DayPart, changes: Partial<DayOffer>, asked: Partial<TripRequest> = {}): readonly DayChoice[] {
  const { days } = choicesFor(tripOffer({ days: [dayOffer(DATE, changes)] }), tripRequest(asked));

  return days[0]?.parts.find(other => other.part === part)?.choices ?? [];
}

function idsOf(part: DayPart, changes: Partial<DayOffer>, asked: Partial<TripRequest> = {}): string[] {
  return choicesOf(part, changes, asked).map(({ place }) => place.id);
}

function daysOf(...dates: string[]): TripRequest['days'] {
  return dates.map(date => ({ date, ...span('9:00', '26:00'), parts: ALL_PARTS }));
}

describe('choicesFor', () => {
  it('Given a whole day, When its choices are collected, Then each part has its places, for everybody', () => {
    const { days } = choicesFor(tripOffer(), tripRequest());
    const told = days[0]?.parts.map(({ choices, needed, part }) => ({
      part,
      needed,
      choices: choices.map(({ base, cents, minutes, place, quality, styles }) =>
        [place.id, cents, quality, base, minutes, ...styles].join(' '),
      ),
    }));

    expect(told).toEqual([
      { part: 'breakfast', needed: true, choices: ['breakfast 1000 80 0 45'] },
      {
        part: 'morning',
        needed: false,
        choices: ['museum 2000 80 50 90 visit/museum', 'garden 2000 80 50 90 visit/outdoors'],
      },
      { part: 'lunch', needed: true, choices: ['lunch 4000 80 20 75 meal/restaurant/trattoria'] },
      {
        part: 'afternoon',
        needed: false,
        choices: ['museum 2000 80 50 90 visit/museum', 'garden 2000 80 50 90 visit/outdoors'],
      },
      { part: 'dinner', needed: true, choices: ['dinner 7000 80 40 90 meal/restaurant/trattoria'] },
      { part: 'evening', needed: false, choices: ['bar 4000 60 50 75 evening/wine'] },
    ]);
  });

  it('Given some parts in any order, When the choices are collected, Then they are in the order of the day', () => {
    const asked = tripRequest({ days: [{ date: DATE, ...span('14:00', '24:00'), parts: ['dinner', 'afternoon'] }] });
    const [day] = choicesFor(tripOffer(), asked).days;

    expect(day).toMatchObject({ date: DATE, from: at('14:00'), to: at('24:00') });
    expect(day?.parts.map(({ part }) => part)).toEqual(['afternoon', 'dinner']);
  });

  it('Given a day that the offer does not know, When the choices are collected, Then it has none', () => {
    const { days } = choicesFor(tripOffer(), tripRequest({ days: daysOf('2026-12-25') }));

    expect(days[0]?.date).toBe('2026-12-25');
    expect(days[0]?.parts.map(({ choices }) => choices)).toEqual([[], [], [], [], [], []]);
  });

  it.each([
    ['restaurant', 75, 20, 90, 40],
    ['pizza', 60, 20, 75, 40],
    ['street-food', 40, 0, 40, 0],
  ] as const)('Given a %s, When it is for a meal, Then it has its time and its points', (kind, ...expected) => {
    const [meal, supper] = [lunch('lunch', { kind }), dinner('dinner', { kind })];
    const [atLunch] = choicesOf('lunch', { lunches: [meal] });
    const [atDinner] = choicesOf('dinner', { dinners: [supper] });

    expect([atLunch?.minutes, atLunch?.base, atDinner?.minutes, atDinner?.base]).toEqual(expected);
    expect(atLunch?.styles).toEqual([`meal/${kind}/trattoria`]);
  });

  it('Given an exhibition and a museum, When both are as good, Then the one that will go away is worth more', () => {
    const visits = [visit('museum', { minutes: 60 }), visit('exhibition', { passing: true, minutes: 45 })];

    expect(choicesOf('morning', { visits }).map(({ minutes, quality }) => [minutes, quality])).toEqual([
      [60, 80],
      [45, 100],
    ]);
  });

  describe('Given an event', () => {
    it.each<[string, DayPart]>([
      ['9:00', 'morning'],
      ['12:59', 'morning'],
      ['13:00', 'afternoon'],
      ['19:59', 'afternoon'],
      ['20:00', 'evening'],
      ['23:30', 'evening'],
    ])('When it starts at %s, Then it is for the %s', (from, expected) => {
      const events = [concert('concert', { time: { from: at(from), to: at(from) + 100 } })];

      expect(ALL_PARTS.filter(part => idsOf(part, { events }).includes('concert'))).toEqual([expected]);
    });

    it('When it is collected, Then it lasts as long as it does, and it is like the others in the same hall', () => {
      const events = [concert('concert', { categories: ['jazz', 'free'], position: away(0) })];

      expect(choicesOf('evening', { events, bars: [] })).toMatchObject([
        { quality: 80, base: 50, minutes: 90, styles: ['evening/jazz', 'evening/free', 'evening/45/9'] },
      ]);
    });
  });

  it('Given a public holiday, When places do not say what they do, Then they are worth less than one that does', () => {
    const visits = [
      visit('open'),
      visit('silent', { maybeClosed: true }),
      visit('unknown', { open: null, maybeClosed: true }),
    ];
    const [open, silent, unknown] = choicesOf('morning', { visits }).map(({ quality }) => quality);

    expect(silent).toBeCloseTo((open ?? 0) * 0.75, 10);
    // The two that are known are open then: with three in four before anybody looks, they are 5 in 6.
    expect(unknown).toBeCloseTo((open ?? 0) * 0.75 * (5 / 6), 10);
  });

  describe('Given places whose hours nobody knows', () => {
    it('When they are collected, Then they are worth as much as they are likely to be open', () => {
      const dinners = [
        dinner('open'),
        dinner('closed', { open: [] }),
        dinner('closes-early', { open: [span('19:00', '21:29')] }),
        dinner('unknown', { open: null }),
        dinner('pizzeria', { kind: 'pizza', open: null }),
      ];

      // Of the restaurants, one in three is open from eight to half past nine: with three in four before anybody
      // looks, they are 4 in 7. Nobody knows the hours of any pizzeria, so it is three in four.
      expect(choicesOf('dinner', { dinners }).map(({ quality }) => quality)).toEqual([
        80,
        80,
        80,
        expect.closeTo((80 * 4) / 7, 10),
        expect.closeTo(60, 10),
      ]);
    });

    it('When it is for lunch, Then only the places of the same kind tell', () => {
      const lunches = [
        lunch('restaurant'),
        lunch('pizzeria', { kind: 'pizza', open: [] }),
        lunch('unknown', { kind: 'pizza', open: null }),
      ];

      // Three in four before anybody looks, and the only other pizzeria is closed: 3 in 5.
      expect(choicesOf('lunch', { lunches })[2]?.quality).toBeCloseTo((80 * 3) / 5, 10);
    });

    it.each([
      ['six', 6, ['unknown', 'pizzeria']],
      ['seven', 7, ['pizzeria']],
    ])('When %s of the same kind are closed at that time, Then these are the ones left: %#', (_, count, expected) => {
      const closed = Array.from({ length: count }, (__, index) => dinner(`closed-${index}`, { open: [] }));
      const unknown = [dinner('unknown', { open: null }), dinner('pizzeria', { kind: 'pizza', open: null })];

      // With three places in four before anybody looks, six that are closed make 3 in 10, and seven make 3 in 11.
      expect(idsOf('dinner', { dinners: [...closed, ...unknown] }).slice(count)).toEqual(expected);
    });

    it('When there are bars and events for the evening, Then only the other bars tell', () => {
      const bars = [bar('open'), bar('unknown', { open: null })];
      const events = [concert('concert', { time: span('21:00', '22:00') })];

      expect(choicesOf('evening', { bars, events })[2]?.quality).toBeCloseTo((60 * 4) / 5, 10);
    });
  });

  it.each<[string, DayPart, Partial<TripRequest>, string[]]>([
    ['only pizza at lunch', 'lunch', { lunchKinds: ['pizza'] }, ['pizza-at-lunch']],
    ['only pizza at dinner', 'lunch', { dinnerKinds: ['pizza'] }, ['restaurant-at-lunch', 'pizza-at-lunch']],
    ['only pizza at dinner', 'dinner', { dinnerKinds: ['pizza'] }, ['pizza']],
    ['only gardens', 'morning', { visitCategories: ['outdoors'] }, ['tour', 'garden']],
    ['only guided tours', 'morning', { eventCategories: ['tour'] }, ['tour', 'museum', 'garden']],
    ['only jazz', 'morning', { eventCategories: ['jazz'] }, ['museum', 'garden']],
    ['only jazz', 'evening', { eventCategories: ['jazz'] }, ['jazz', 'wine', 'beer']],
    ['only beer', 'evening', { barCategories: ['beer'] }, ['jazz', 'beer']],
    ['anything', 'evening', {}, ['jazz', 'wine', 'beer']],
    ['anything but two places', 'evening', { without: ['jazz', 'wine'] }, ['beer']],
    ['anything but a museum', 'afternoon', { without: ['museum'] }, ['garden']],
  ])('Given somebody who wants %s, When it is for the %s, Then the rest is left out', (_, part, asked, expected) => {
    const day = {
      lunches: [lunch('restaurant-at-lunch'), lunch('pizza-at-lunch', { kind: 'pizza' })],
      dinners: [dinner('restaurant'), dinner('pizza', { kind: 'pizza' })],
      bars: [bar('wine'), bar('beer', { categories: ['beer'] })],
      events: [
        concert('tour', { categories: ['tour'], time: span('10:00', '12:00') }),
        concert('jazz', { categories: ['jazz'] }),
      ],
    };

    expect(idsOf(part, day, asked)).toEqual(expected);
  });

  it('Given a breakfast that somebody found closed, When the choices are collected, Then it is not there', () => {
    const breakfasts = [breakfast('closed'), breakfast('open')];

    expect(idsOf('breakfast', { breakfasts }, { without: ['closed'] })).toEqual(['open']);
  });

  it('Given somebody who wants dinner at half past eight, When it is planned, Then it is then and not around then', () => {
    const [usual, exact] = [null, at('20:30')].map(dinnerAt => {
      return choicesFor(tripOffer(), tripRequest({ dinnerAt })).days[0]?.parts.map(({ time }) => time);
    });

    expect(usual).toEqual(ALL_PARTS.map(part => tripOffer().times[part]));
    expect(exact?.[4]).toEqual({ earliest: at('20:30'), usual: at('20:30'), latest: at('20:30') });
    expect(exact?.toSpliced(4, 1)).toEqual(usual?.toSpliced(4, 1));
  });

  describe('Given a trip of three days', () => {
    const stays = [
      stay('rooms', { charges: [charge({ mostNights: 1 })] }),
      stay('single', { sleeps: 1 }),
      stay('closed'),
    ];
    const asked = { days: daysOf('2026-10-10', '2026-10-11', '2026-10-12'), without: ['closed'] };

    it('When they need a stay, Then it is for two nights and for everybody, with its charges', () => {
      const { nights, stays: found } = choicesFor(tripOffer({ stays }), tripRequest({ ...asked, stay: true }));

      expect(nights).toBe(2);
      // Twice 90, and the tax of 3 each for the first night.
      expect(found.map(({ cents, quality, stay: { id } }) => [id, quality, cents])).toEqual([['rooms', 80, 18600]]);
    });

    it('When they have somewhere to sleep, Then there is no night to pay', () => {
      const { nights, stays: found } = choicesFor(tripOffer({ stays }), tripRequest(asked));

      expect([nights, found]).toEqual([0, []]);
    });
  });

  it('Given somebody who leaves the day they arrive, When they ask for a stay, Then there is no night', () => {
    expect(choicesFor(tripOffer(), tripRequest({ stay: true }))).toMatchObject({ nights: 0, stays: [] });
  });

  it('Given a style that is common in the city, When it is counted, Then it can come back as often', () => {
    const fish = { cuisine: 'fish' };
    const day = {
      lunches: [lunch('l1'), lunch('l2'), lunch('l3', fish)],
      dinners: [dinner('d1'), dinner('d2'), dinner('d3', fish)],
    };
    const days = ['2026-10-10', '2026-10-11', '2026-10-12'];
    const { often } = choicesFor(
      tripOffer({ days: days.map(date => dayOffer(date, day)) }),
      tripRequest({ days: daysOf(...days) }),
    );

    // They have six meals: two places in three are trattorias, and one is fish. The six visits are half and half.
    expect(Object.fromEntries(often)).toEqual({
      'meal/restaurant/trattoria': 4,
      'meal/restaurant/fish': 2,
      'visit/museum': 3,
      'visit/outdoors': 3,
      'evening/wine': 3,
    });
  });

  it('Given many styles and only one meal, When they are counted, Then each can be there once', () => {
    const dinners = ['trattoria', 'fish', 'asian'].map(cuisine => dinner(cuisine, { cuisine }));
    const { often } = choicesFor(
      tripOffer({ days: [dayOffer(DATE, { dinners })] }),
      tripRequest({ days: [{ date: DATE, ...span('18:00', '26:00'), parts: ['dinner'] }] }),
    );

    expect([...often.values()]).toEqual([1, 1, 1]);
  });

  it('Given a cover charge at dinner, When the choices are collected, Then it is in what the dinner costs', () => {
    const cover = charge({ name: 'cover-charge', rates: [rate({ fixed: 2.5 })] });

    expect(choicesOf('dinner', { dinners: [dinner('dinner', { charges: [cover] })] })[0]?.cents).toBe(7500);
  });
});
