import { describe, expect, it } from 'vitest';
import { problemFor } from '../../src/helpers/trip-problem.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripProblem } from '../../src/models/trip-problem.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, bar, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { ALL_PARTS, breakfast, dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

/*
 * One whole day and its night, for two: 90 to sleep, 10 for breakfast, 20 for each visit, 40 for lunch, 70 for dinner
 * and 40 for a drink. It costs 290, and it is as much as two evenings and a third.
 */
function problem(
  { day = {}, offer = {} }: { readonly day?: Partial<DayOffer>; readonly offer?: Partial<TripOffer> },
  asked: Partial<TripRequest> = {},
): TripProblem {
  const days = [dayOffer('2026-10-10', day), dayOffer('2026-10-11')];

  return problemFor(
    tripOffer({ days, ...offer }),
    tripRequest({ budget: 290, stay: true, days: aDayAndANight(), ...asked }),
  );
}

function aDayAndANight(parts: readonly DayPart[] = ALL_PARTS): TripRequest['days'] {
  return [
    { date: '2026-10-10', ...span('9:00', '26:00'), parts },
    { date: '2026-10-11', ...span('9:00', '26:00'), parts: [] },
  ];
}

describe('problemFor', () => {
  it('Given a budget that is what a trip usually costs, When it is worked out, Then all of it is there to spend', () => {
    const { centWorth, dearest, purse, rideCents, terms, weight } = problem({});

    expect(terms).toMatchObject({ people: 2, budget: 29000, worthSpending: 1.5 });
    expect(purse).toBe(29000);
    expect(weight).toBeCloseTo(7 / 3, 10);
    // A hundredth of what the trip costs is worth one point for each evening.
    expect(centWorth * 290).toBeCloseTo(7 / 3, 10);
    expect(rideCents).toBe(460);
    // The dinner, with a ride to go and one to come back.
    expect(dearest).toBe(7000 + 920);
  });

  it('Given a day and a night, When the money is shared out, Then each part has its limit', () => {
    const { limits } = problem({});

    // The night takes 45 in a hundred and the day 55, of which dinner is 35 in a hundred, and so on. To each, 10 more.
    expect(limits.stay).toBeCloseTo(290 * 55, 6);
    expect(limits.parts.breakfast).toBeCloseTo(290 * (2.75 + 10), 6);
    expect(limits.parts.morning).toBeCloseTo(290 * (5.5 + 10), 6);
    expect(limits.parts.lunch).toBeCloseTo(290 * (11 + 10), 6);
    expect(limits.parts.afternoon).toBeCloseTo(290 * (5.5 + 10), 6);
    expect(limits.parts.dinner).toBeCloseTo(290 * (19.25 + 10), 6);
    expect(limits.parts.evening).toBeCloseTo(290 * (11 + 10), 6);
  });

  it('Given two whole days, When the money is shared out, Then each part has a smaller share', () => {
    const days = ['2026-10-10', '2026-10-11'].map(date => ({ date, ...span('9:00', '26:00'), parts: ALL_PARTS }));
    const { limits, weight } = problem({}, { budget: 490, days });

    // A night and two days are 1.55 days with their night: a tenth of a day is what they can go past.
    expect(limits.stay).toBeCloseTo((49000 * (0.45 + 0.1)) / 1.55, 6);
    expect(limits.parts.dinner).toBeCloseTo((49000 * (0.1925 + 0.1)) / 1.55, 6);
    expect(weight).toBeCloseTo(13 / 3, 10);
  });

  it('Given two nights with their dinners, When the money is shared out, Then the stay takes the share of both', () => {
    const days = ['2026-10-10', '2026-10-11', '2026-10-12'].map((date, index) => ({
      date,
      ...span('18:00', '26:00'),
      parts: index < 2 ? (['dinner'] as const) : [],
    }));
    const { limits, purse } = problem({}, { budget: 320, days });

    // Two nights and two dinners are 1.285 days with their night: 0.9 for the nights, and 0.385 for the dinners.
    expect(purse).toBe(32000);
    expect(limits.stay).toBeCloseTo((32000 * (0.9 + 0.2)) / 1.285, 6);
    expect(limits.parts.dinner).toBeCloseTo((32000 * (0.1925 + 0.1)) / 1.285, 6);
  });

  it('Given only a dinner and a drink, When the money is shared out, Then they share all of it', () => {
    const days = [{ date: '2026-10-10', ...span('18:00', '26:00'), parts: ['dinner', 'evening'] as const }];
    const { limits, weight } = problem({}, { budget: 110, days, stay: false });

    expect(limits.parts.dinner).toBeCloseTo(11000 * (35 / 55 + 0.1), 6);
    expect(limits.parts.evening).toBeCloseTo(11000 * (20 / 55 + 0.1), 6);
    expect(weight).toBeCloseTo(2 / 3, 10);
  });

  it.each([
    ['less than the trip is worth there', 400, false, 40000],
    ['more than the trip is worth there', 1000, false, 43500],
    ['more, to somebody who would rather spend it', 1000, true, 87000],
    ['without a limit', Number.POSITIVE_INFINITY, false, 43500],
  ])('Given a budget that is %s, When it is worked out, Then so much is there to spend', (...given) => {
    const [, budget, spendMore, expected] = given;

    expect(problem({}, { budget, spendMore }).purse).toBeCloseTo(expected, 6);
  });

  it('Given places of any price, When it is worked out what a trip usually costs, Then the free ones do not count', () => {
    const day = {
      visits: [0, 0, 0, 4, 6].map(price => visit(`v${String(price)}`, { price })),
      lunches: [10, 30, 20].map(price => lunch(`l${String(price)}`, { price })),
    };
    const { purse } = problem({ day }, { budget: 10000 });

    // Of the visits 6 is the one in the middle of the paid ones, and of the lunches 20.
    expect(purse).toBeCloseTo(1.5 * (9000 + 1000 + 1200 + 4000 + 1200 + 7000 + 4000), 6);
  });

  it('Given places of two days, When it is worked out what each part usually costs, Then all of them count', () => {
    const lunchesAt = (...prices: readonly number[]): Partial<DayOffer> => ({
      lunches: prices.map(price => lunch(`l${String(price)}`, { price })),
    });
    const days = [dayOffer('2026-10-10', lunchesAt(0, 10, 12)), dayOffer('2026-10-11', lunchesAt(14, 16, 50))];
    const asked = days.map(({ date }) => ({ date, ...span('9:00', '26:00'), parts: ['breakfast', 'lunch'] as const }));

    // For two. Of the five that are not free, the one in the middle costs 14.
    expect(problem({ offer: { days } }, { days: asked }).usual).toEqual({
      breakfast: 1000,
      morning: 0,
      lunch: 2800,
      afternoon: 0,
      dinner: 0,
      evening: 0,
    });
  });

  it('Given a day where everything is free, When it is worked out, Then there is nothing to spend', () => {
    const day = { visits: [visit('garden', { price: 0 })] };
    const { centWorth, dearest, purse } = problem({ day }, { days: aDayAndANight(['morning']).slice(0, 1) });

    expect([purse, dearest]).toEqual([0, 920]);
    expect(centWorth).toBeCloseTo(100 / 3, 10);
  });

  it('Given a city whose fare nobody knows, When it is worked out, Then the rides cost nothing', () => {
    expect(problem({ offer: { rideFare: null } }).rideCents).toBe(0);
  });

  it('Given places here and there, When it is worked out where they are, Then only the good ones count', () => {
    const day = {
      breakfasts: [breakfast('good', { quality: 50, position: away(10) })],
      visits: [],
      lunches: [lunch('bad', { quality: 49, position: away(100) })],
      dinners: [dinner('good', { position: away(20) })],
      bars: [bar('good', { position: away(30) })],
    };
    const { middle } = problem({ day });

    expect(middle?.latitude).toBeCloseTo(away(20).latitude, 10);
    expect(middle?.longitude).toBeCloseTo(9, 10);
  });

  it('Given nowhere to go, When it is worked out where the places are, Then there is no middle', () => {
    expect(problem({ offer: { stays: [stay('stay')], days: [] } }).middle).toBeNull();
  });
});
