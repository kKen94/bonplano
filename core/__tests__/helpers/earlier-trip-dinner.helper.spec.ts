import { describe, expect, it } from 'vitest';
import { suggestEarlierTripDinner } from '../../src/helpers/earlier-trip-dinner.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { EarlierDinner } from '../../src/models/suggestion.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripPlan } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { at, away, bar, concert, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { plannedTrip } from '../fixtures/planned-trip.fixture.ts';
import { dayOffer, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'];

/** Dinner at eight ends at half past nine: to be at this concert, it has to start at half past seven. */
const AT_NINE = concert('concert', { time: span('21:00', '22:30') });

/** It closes too early for a drink after the concert. */
const BAR = bar('bar', { open: [span('17:00', '23:00')] });

interface Given {
  /** What is different on each day. */
  readonly days: readonly Partial<DayOffer>[];
  readonly parts?: readonly DayPart[];
  readonly offer?: Partial<TripOffer>;
  readonly asked?: Partial<TripRequest>;
}

function ask({ asked = {}, days, offer = {}, parts = ['dinner', 'evening'] }: Given): {
  offer: TripOffer;
  request: TripRequest;
} {
  return {
    offer: tripOffer({
      days: days.map((city, index) => dayOffer(DATES[index] ?? '', { bars: [BAR], ...city })),
      ...offer,
    }),
    request: tripRequest({
      dinnerAt: at('20:00'),
      days: days.map((_, index) => ({ date: DATES[index] ?? '', ...span('9:00', '26:00'), parts })),
      ...asked,
    }),
  };
}

/** What the app says to somebody who is looking at a trip with these places. */
function suggest(
  given: Given,
  places: readonly (readonly string[])[] = [['dinner', 'bar']],
): EarlierDinner<TripPlan> | null {
  const { offer, request } = ask(given);

  return suggestEarlierTripDinner(offer, request, plannedTrip(offer, request, places));
}

function timesOf(plan: TripPlan | undefined): string[][] | undefined {
  return plan?.days.map(({ stops }) =>
    stops.map(({ from, place }) => `${place.id} ${Math.floor(from / 60)}:${String(from % 60).padStart(2, '0')}`),
  );
}

describe('suggestEarlierTripDinner', () => {
  it('Given a concert during dinner, When half an hour is enough to catch it, Then dinner is moved by that', () => {
    const suggestion = suggest({ days: [{ events: [AT_NINE] }] });

    expect(suggestion?.event).toBe(AT_NINE);
    expect(suggestion?.start).toBe(at('19:30'));
    expect(timesOf(suggestion?.plan)).toEqual([['dinner 19:30', 'concert 21:00']]);
  });

  it.each([
    ['21:15', '19:45'],
    ['20:45', '19:15'],
    ['20:30', '19:00'],
    ['20:29', null],
  ])('Given a concert at %s, When an hour is the most to move dinner by, Then dinner is at: %s', (from, start) => {
    const events = [concert('concert', { time: span(from, '22:00') })];

    expect(suggest({ days: [{ events }] })?.start ?? null).toBe(start && at(start));
  });

  it('Given a city that has dinner late, When dinner would be before that, Then there is no suggestion', () => {
    const startWith = (earliest: string): number | undefined => {
      const { times } = tripOffer();
      const dinnerTime = { ...times.dinner, earliest: at(earliest) };

      return suggest({ days: [{ events: [AT_NINE] }], offer: { times: { ...times, dinner: dinnerTime } } })?.start;
    };

    expect(startWith('19:30')).toBe(at('19:30'));
    expect(startWith('19:31')).toBeUndefined();
  });

  it.each([
    ['is better than half of the others', 50, [], true],
    ['is worse than half of the others', 49, [], false],
    ['is worse than half of the others, and is what somebody likes', 49, ['concert'], true],
    ['is better than half of the others, and is not what somebody likes', 90, ['theatre'], false],
  ])('Given a concert that %s, When dinner could be earlier, Then it is worth saying or not', (...given) => {
    const [, quality, eventCategories, expected] = given;

    expect(suggest({ days: [{ events: [{ ...AT_NINE, quality }] }], asked: { eventCategories } }) !== null).toBe(
      expected,
    );
  });

  it.each([
    ['less than ten points', 31, true],
    ['ten points', 30, false],
  ])('Given a concert that takes %s from the trip, When it is weighed, Then it is worth it or not', (...given) => {
    const [, quality, expected] = given;
    const days = [{ events: [{ ...AT_NINE, quality }] }];

    // The drink is worth 60. The concert costs the same, and is worth 20 more than its quality because it is only today.
    expect(suggest({ days, asked: { eventCategories: ['concert'] } }) !== null).toBe(expected);
  });

  it('Given two concerts, When dinner can catch either, Then the better trip is suggested', () => {
    const eventWith = (quality: number): string[] => {
      // The best one is twenty minutes away. The way is a kilometre and a half: it takes seven and a half points.
      const events = [
        { ...AT_NINE, id: 'best', quality, position: away(20) },
        { ...AT_NINE, id: 'near', quality: 80 },
      ];

      return [events, events.toReversed()].map(both => suggest({ days: [{ events: both }] })?.event.id ?? '');
    };

    expect(eventWith(88)).toEqual(['best', 'best']);
    expect(eventWith(87)).toEqual(['near', 'near']);
  });

  it.each([
    ['19:30', at('19:30')],
    ['19:35', undefined],
  ])('Given a visit that ends at %s, When dinner has to be at half past seven, Then it is: %s', (end, expected) => {
    // The concert is worth so much more than the drink that the trip would be better even without the visit.
    const visits = [visit('villa', { quality: 0, minutes: at(end) - at('17:30'), open: [span('17:30', end)] })];
    const days = [{ visits, events: [{ ...AT_NINE, quality: 100 }] }];

    expect(suggest({ days, parts: ['afternoon', 'dinner', 'evening'] }, [['villa', 'dinner', 'bar']])?.start).toBe(
      expected,
    );
  });

  it('Given a restaurant that opens at eight, When dinner has to be earlier, Then it is somewhere else', () => {
    const dinners = [dinner('dinner', { open: [span('20:00', '24:00')] }), dinner('other', { quality: 75 })];

    expect(timesOf(suggest({ days: [{ dinners, events: [AT_NINE] }] })?.plan)).toEqual([
      ['other 19:30', 'concert 21:00'],
    ]);
  });

  it('Given a bar that is open late, When there is a better one than the concert, Then there is a drink after it', () => {
    const bars = [BAR, bar('late', { price: 0, quality: 95 })];

    expect(timesOf(suggest({ days: [{ bars, events: [AT_NINE] }] })?.plan)).toEqual([
      ['dinner 19:30', 'concert 21:00', 'late 22:30'],
    ]);
  });

  it('Given a late bar, When it takes all the money that is left, Then there is a drink all the same', () => {
    const given: Given = {
      days: [{ bars: [BAR, bar('late', { price: 25, quality: 95 })], events: [AT_NINE] }],
      asked: { budget: 160 },
    };

    expect(suggest(given)?.plan.total).toBe(160);
  });

  it.each([
    ['they cannot pay for', { price: 25, quality: 95 }],
    ['is not worth its money', { price: 24, quality: 1 }],
  ])('Given a late bar that %s, When there is a concert, Then there is no drink after it', (_, late) => {
    const given: Given = { days: [{ bars: [BAR, bar('late', late)], events: [AT_NINE] }], asked: { budget: 159 } };

    expect(timesOf(suggest(given)?.plan)).toEqual([['dinner 19:30', 'concert 21:00']]);
  });

  it('Given a day with more in it, When dinner is earlier, Then the rest stays', () => {
    const given: Given = { days: [{ events: [AT_NINE] }], parts: ['afternoon', 'dinner', 'evening'] };

    expect(timesOf(suggest(given, [['garden', 'dinner', 'bar']])?.plan)).toEqual([
      ['garden 15:30', 'dinner 19:30', 'concert 21:00'],
    ]);
  });

  it('Given an afternoon that ends too late, When dinner would be earlier, Then there is no suggestion', () => {
    const endingAt = (end: string): Given => ({
      days: [{ events: [AT_NINE], visits: [visit('villa', { minutes: at(end) - at('15:30') })] }],
      parts: ['afternoon', 'dinner', 'evening'],
    });

    expect(suggest(endingAt('19:30'), [['villa', 'dinner', 'bar']])?.start).toBe(at('19:30'));
    expect(suggest(endingAt('19:35'), [['villa', 'dinner', 'bar']])).toBeNull();
  });

  it('Given a visit that is worth more than the concert, When there is no time for both, Then there is none', () => {
    const given: Given = {
      days: [{ bars: [], events: [{ ...AT_NINE, quality: 1 }], visits: [visit('villa', { minutes: 245 })] }],
      parts: ['afternoon', 'dinner', 'evening'],
      asked: { eventCategories: ['concert'] },
    };

    // The visit ends at 19:35. Dinner can still be a quarter of an hour earlier, and it is not enough for the concert.
    expect(suggest(given, [['villa', 'dinner']])).toBeNull();
  });

  it('Given only so much money, When the concert costs more than the drink, Then it has to fit', () => {
    const suggestionWith = (budget: number): EarlierDinner<TripPlan> | null =>
      suggest({ days: [{ events: [{ ...AT_NINE, price: 25 }] }], asked: { budget } });

    expect(suggestionWith(120)?.plan.total).toBe(120);
    expect(suggestionWith(119.99)).toBeNull();
  });

  it.each<[string, Given]>([
    ['they can be there after a dinner at eight', { days: [{ events: [concert('concert')] }] }],
    ['they have not said when to have dinner', { days: [{ events: [AT_NINE] }], asked: { dinnerAt: null } }],
  ])('Given a concert, When %s, Then there is no dinner to move', (_, given) => {
    expect(suggest(given)).toBeNull();
  });

  it.each<[readonly DayPart[], string]>([
    [['dinner'], 'dinner'],
    [['evening'], 'bar'],
  ])('Given somebody who asks only for: %j, When there is a concert, Then there is no suggestion', (parts, id) => {
    expect(suggest({ days: [{ events: [AT_NINE] }], parts }, [[id]])).toBeNull();
  });

  describe('Given a trip of two days', () => {
    const evenings = [
      ['dinner', 'bar'],
      ['dinner', 'bar'],
    ];

    it('When there is a concert on each, Then they are suggested one after the other', () => {
      // Two concerts in the same hall would look alike.
      const play = { ...AT_NINE, id: 'play', quality: 70, categories: ['theatre'], position: away(5) };
      const days = [{ events: [AT_NINE] }, { events: [play] }];
      const { offer, request } = ask({ days });
      const first = suggestEarlierTripDinner(offer, request, plannedTrip(offer, request, evenings));
      const second = first && suggestEarlierTripDinner(offer, request, first.plan);

      expect(timesOf(first?.plan)).toEqual([
        ['dinner 20:00', 'bar 21:30'],
        ['dinner 19:15', 'play 21:00'],
      ]);
      expect(timesOf(second?.plan)).toEqual([
        ['dinner 19:30', 'concert 21:00'],
        ['dinner 19:15', 'play 21:00'],
      ]);
      expect(second && suggestEarlierTripDinner(offer, request, second.plan)).toBeNull();
    });

    it.each([
      ['first', [{ events: [AT_NINE] }, {}]],
      ['last', [{}, { events: [AT_NINE] }]],
    ])('When they sleep far away and the concert is on the %s, Then all the rides are in the bill', (_, days) => {
      const stays = [stay('far', { position: away(-40) })];
      const suggestion = suggest({ days, offer: { stays }, asked: { stay: true } }, evenings);

      // A night, two dinners, a drink and a concert. There and back on the first day, and only there on the last.
      expect(suggestion?.plan.total).toBeCloseTo(90 + 2 * 70 + 2 * 40 + 3 * 4.6, 10);
    });

    it('When there is a bar for a drink after the concert, Then it is not the one of the other evening', () => {
      const [late, later] = [bar('late', { price: 0, quality: 95 }), bar('later', { price: 0, quality: 90 })];
      const drinksWith = (...bars: readonly ReturnType<typeof bar>[]): string[][] | undefined =>
        timesOf(
          suggest({ days: [{ bars }, { bars: [BAR, ...bars], events: [AT_NINE] }] }, [
            ['dinner', 'late'],
            ['dinner', 'bar'],
          ])?.plan,
        );

      expect(drinksWith(late)?.[1]).toEqual(['dinner 19:30', 'concert 21:00']);
      expect(drinksWith(late, later)?.[1]).toEqual(['dinner 19:30', 'concert 21:00', 'later 22:30']);
    });

    it('When the concert is the one of the day before, Then nobody goes twice', () => {
      const days = [{ events: [concert('concert')] }, { events: [AT_NINE] }];

      expect(
        suggest({ days }, [
          ['dinner', 'concert'],
          ['dinner', 'bar'],
        ]),
      ).toBeNull();
      expect(suggest({ days }, evenings)?.event).toBe(AT_NINE);
    });
  });
});
