import { describe, expect, it } from 'vitest';
import { proposeTrips } from '../../src/helpers/propose-trips.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayOffer } from '../../src/models/trip-offer.model.ts';
import type { PlannedDay, TripPlan } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { at, bar, dinner, span } from '../fixtures/evening.fixture.ts';
import { madeUpTrip } from '../fixtures/made-up-trip.fixture.ts';
import { brokenRules } from '../fixtures/trip-rules.fixture.ts';
import { breakfast, dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATE = '2026-10-10';

function many<Place>(length: number, make: (id: string) => Place): Place[] {
  return Array.from({ length }, (_, index) => make(String(index)));
}

/** The trips for one day with these parts. */
function propose(
  city: Partial<DayOffer>,
  parts: readonly DayPart[],
  asked: Partial<TripRequest> = {},
  first: TripPlan | null = null,
): TripPlan[] {
  const offer = tripOffer({ days: [dayOffer(DATE, city)] });
  const request = tripRequest({ days: [{ date: DATE, ...span('9:00', '26:00'), parts }], ...asked });

  return [...proposeTrips(offer, request, first)];
}

function placesOf(plans: readonly TripPlan[]): string[][] {
  return plans.map(({ days }) => days.flatMap(({ stops }) => stops.map(({ place }) => place.id)));
}

describe('proposeTrips', () => {
  it('Given a city with a lot to choose from, When trips are proposed, Then they are five and have nothing in common', () => {
    const city = { lunches: many(7, id => lunch(`l${id}`)), dinners: many(7, id => dinner(`d${id}`)) };
    const places = placesOf(propose(city, ['lunch', 'dinner'])).flat();

    expect(places).toHaveLength(10);
    expect(new Set(places).size).toBe(10);
  });

  it('Given two trattorias and a worse fish restaurant, When there is a second trip, Then it is the fish', () => {
    const dinners = [
      dinner('trattoria'),
      dinner('other-trattoria', { quality: 78 }),
      dinner('fish', { quality: 60, cuisine: 'fish' }),
    ];

    expect(placesOf(propose({ dinners }, ['dinner']))).toEqual([['trattoria'], ['fish'], ['other-trattoria']]);
  });

  it.each([
    ['a quarter is new', ['breakfast', 'lunch', 'dinner', 'evening'] as const, 2],
    ['less than a quarter is new', ['breakfast', 'morning', 'lunch', 'dinner', 'evening'] as const, 1],
  ])(
    'Given a village where %s after the first trip, When there is a second, Then it is worth it or not',
    (...given) => {
      const [, parts, expected] = given;
      const city = {
        breakfasts: [breakfast('cafe')],
        visits: dayOffer(DATE).visits.slice(0, 1),
        lunches: [lunch('inn')],
        dinners: [dinner('trattoria'), dinner('pizzeria', { kind: 'pizza' })],
        bars: [bar('pub')],
      };

      expect(propose(city, parts)).toHaveLength(expected);
    },
  );

  it('Given two cheap places to eat, When there is no money for others, Then new museums do not make a new trip', () => {
    const visits = Array.from({ length: 8 }, (_, index) => visit(`museum-${String(index)}`, { price: 0 }));
    const lunches = [lunch('cheap', { price: 10 }), lunch('dear', { price: 40 })];
    const dinners = [dinner('street', { price: 10 }), dinner('restaurant', { price: 45 })];
    const parts = ['morning', 'lunch', 'afternoon', 'dinner'] as const;

    expect(propose({ dinners, lunches, visits }, parts, { budget: 45 })).toHaveLength(1);
    expect(propose({ dinners, lunches, visits }, parts, { budget: 200 })).toHaveLength(2);
  });

  it('Given a cheap lunch that leaves money for dinner, When it was proposed, Then the next trip goes elsewhere', () => {
    const lunches = [lunch('cheap', { price: 10 }), lunch('dear', { price: 25 })];
    const dinners = [
      dinner('best', { price: 20, quality: 100 }),
      dinner('good', { price: 20, quality: 30 }),
      dinner('poor', { price: 10, quality: 0 }),
    ];
    const bars = [bar('jazz', { price: 10, quality: 100 }), bar('wine', { price: 10, quality: 30 })];
    const trips = propose({ bars, dinners, lunches }, ['lunch', 'dinner', 'evening'], { budget: 90 });

    // With the cheap one again, dinner would be better and the money would be shared better.
    expect(placesOf(trips).slice(0, 2)).toEqual([
      ['cheap', 'best', 'jazz'],
      ['dear', 'poor', 'wine'],
    ]);
  });

  it.each<[string, Partial<DayOffer>, Partial<TripRequest>]>([
    ['a budget that is too small', {}, { budget: 69 }],
    ['nothing at all in the city', { dinners: [] }, {}],
  ])('Given %s, When trips are proposed, Then there is none', (_, city, asked) => {
    expect(propose(city, ['dinner'], asked)).toEqual([]);
  });

  it('Given a first trip with an evening out, When money is tight, Then the others have one too', () => {
    const city = {
      dinners: [dinner('d1', { price: 20 }), dinner('d2', { price: 24 }), dinner('d3', { price: 25 })],
      bars: [bar('b1', { price: 5 }), bar('b2', { price: 6, quality: 5 }), bar('b3', { price: 7, quality: 1 })],
    };
    const trips = propose(city, ['dinner', 'evening'], { budget: 64 });

    expect(trips.length).toBeGreaterThan(2);
    expect(trips.flatMap(({ days }) => days.flatMap(({ missing }) => missing))).toEqual([]);
  });

  it('Given somebody who takes only the first, When it is asked for, Then the others are still to be found', () => {
    const offer = tripOffer({ days: [dayOffer(DATE, { dinners: many(6, id => dinner(`d${id}`)) })] });
    const trips = proposeTrips(
      offer,
      tripRequest({ days: [{ date: DATE, ...span('18:00', '26:00'), parts: ['dinner'] }] }),
    );

    expect(trips.next().value?.total).toBe(70);
    expect([...trips]).toHaveLength(4);
  });

  it('Given a trip that the app has suggested, When it starts from that one, Then the others are unlike it', () => {
    const dinners = many(3, id => dinner(`d${id}`));
    const [, second] = propose({ dinners }, ['dinner']);
    const trips = propose({ dinners }, ['dinner'], {}, second);

    expect(trips[0]).toBe(second);
    expect(placesOf(trips)).toEqual([['d1'], ['d0'], ['d2']]);
  });

  // Whatever the city is like, every trip can really be done.
  it.each(
    [
      { days: 1, parts: 6, places: [1, 8] as const },
      { days: 3, parts: 6, places: [2, 6] as const },
    ].flatMap(size => Array.from({ length: 25 }, (_, index) => ({ ...size, seed: 1000 + index }))),
  )('Given made-up trip $seed of $days days, When trips are proposed, Then each keeps all the rules', given => {
    const { seed, ...size } = given;
    const { offer, request } = madeUpTrip(seed, size);
    const trips = [...proposeTrips(offer, request)];

    expect(trips.length).toBeLessThanOrEqual(5);
    expect(trips.flatMap(trip => brokenRules(trip, request))).toEqual([]);
  });
});

describe('brokenRules', () => {
  const { offer, request } = madeUpTrip(1014, { days: 3, parts: 6, places: [2, 6] });
  const plan = proposeTrips(offer, request).next().value as TripPlan;
  const longest = plan.days.reduce((most, day) => (day.stops.length > most.stops.length ? day : most));

  /** The trip with something changed in the day that has the most stops. */
  function withDay(change: (day: PlannedDay) => PlannedDay): TripPlan {
    return { ...plan, days: plan.days.map(day => (day === longest ? change(day) : day)) };
  }

  it.each<[string, () => TripPlan, string]>([
    ['costs more than it says', () => ({ ...plan, total: plan.total - 1 }), 'the total is what everything costs'],
    ['has no bed', () => ({ ...plan, stay: null }), 'there is a stay when they need one'],
    ['is a day shorter', () => ({ ...plan, days: plan.days.slice(1) }), 'every day is there'],
    [
      'is in two places at once',
      () => withDay(day => ({ ...day, stops: day.stops.map(stop => ({ ...stop, from: at('6:00') })) })),
      'there is time for every way',
    ],
    [
      'finds the doors closed',
      () =>
        withDay(day => ({
          ...day,
          stops: day.stops.map(stop => ({ ...stop, place: { ...stop.place, open: [] } }) as typeof stop),
        })),
      'every place is open the whole time',
    ],
    [
      'goes back to where it was',
      () => withDay(day => ({ ...day, stops: [...day.stops, ...day.stops.slice(0, 1)] })),
      'no place comes twice on a day',
    ],
    ['hides what is missing', () => withDay(day => ({ ...day, stops: day.stops.slice(1) })), 'what is missing is'],
  ])('Given a trip that %s, When its rules are checked, Then it is caught', (_, change, rule) => {
    expect(longest.stops.length).toBeGreaterThan(2);
    expect(brokenRules(plan, request)).toEqual([]);
    expect(brokenRules(change(), request).join()).toContain(rule);
  });
});
