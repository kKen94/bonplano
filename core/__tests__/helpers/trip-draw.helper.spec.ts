import { describe, expect, it } from 'vitest';
import { seenIn } from '../../src/helpers/repeats.helper.ts';
import { drawDay, layDay, layTrip } from '../../src/helpers/trip-draw.helper.ts';
import { problemFor } from '../../src/helpers/trip-problem.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayChoice, DayChoices } from '../../src/models/trip-choices.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripProblem } from '../../src/models/trip-problem.model.ts';
import { away, bar, concert, span, stay } from '../fixtures/evening.fixture.ts';
import { breakfast, choice, dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'];
const NOTHING_ELSE = { price: 0, seen: seenIn([]), most: Number.POSITIVE_INFINITY };

function problemWith(parts: readonly DayPart[], city: Partial<DayOffer>, offer: Partial<TripOffer> = {}): TripProblem {
  return problemFor(
    tripOffer({ days: DATES.map(date => dayOffer(date, city)), ...offer }),
    tripRequest({ stay: true, days: DATES.map(date => ({ date, ...span('9:00', '26:00'), parts })) }),
  );
}

function firstDayOf(problem: TripProblem): DayChoices {
  const [day] = problem.choices.days;

  if (day === undefined) {
    throw new Error('A trip has at least one day.');
  }

  return day;
}

/** What there is on the first day, when the rest of the trip is like this. */
function drawn(problem: TripProblem, rest: Partial<typeof NOTHING_ELSE> = {}): string[] {
  const at = { day: firstDayOf(problem), stay: null, isLast: false };

  return drawDay(problem, at, { ...NOTHING_ELSE, ...rest }).stops.map(({ choice: { place } }) => place.id);
}

function choiceOf(problem: TripProblem, id: string): DayChoice {
  const found = firstDayOf(problem)
    .parts.flatMap(({ choices }) => choices)
    .find(({ place }) => place.id === id);

  if (found === undefined) {
    throw new Error(`There is no ${id}.`);
  }

  return found;
}

describe('drawDay', () => {
  // The good one is worth 30 points more, and costs 4000 cents more.
  const LUNCHES = {
    lunches: [lunch('good', { price: 30, quality: 90 }), lunch('cheap', { price: 10, quality: 60 })],
  };

  it.each([
    ['the money can do nothing else', 0, 'good'],
    ['a cent does less elsewhere', 0.0074, 'good'],
    ['a cent does more elsewhere', 0.0076, 'cheap'],
  ])('Given a better place that is dearer, When %s, Then the right one is chosen', (_, price, expected) => {
    expect(drawn(problemWith(['lunch'], LUNCHES), { price })).toEqual([expected]);
  });

  it('Given money that is better spent than left, When a dearer place is a little worse, Then they go there', () => {
    const lunches = [lunch('good', { quality: 90 }), lunch('dearer', { price: 30, quality: 80 })];
    const problem = problemWith(['lunch'], { lunches });

    // Two thousand cents more, for ten points less.
    expect(drawn(problem, { price: -0.0049 })).toEqual(['good']);
    expect(drawn(problem, { price: -0.0051 })).toEqual(['dearer']);
  });

  it('Given ten dear places and a cheap one, When a cent does more elsewhere, Then the cheap one is found', () => {
    const dear = Array.from({ length: 10 }, (_, index) => lunch(`dear-${String(index)}`, { price: 30, quality: 90 }));
    const problem = problemWith(['lunch'], { lunches: [...dear, ...LUNCHES.lunches.slice(1)] });

    expect(drawn(problem, { price: 0.0076 })).toEqual(['cheap']);
  });

  it('Given a better lunch that takes a ride, When a cent does more elsewhere, Then the ride is not worth it', () => {
    const lunches = [lunch('far', { quality: 99, position: away(40) }), lunch('near', { quality: 60 })];
    const problem = problemWith(['morning', 'lunch'], { lunches, visits: [visit('museum')] });

    // It is 39 points better, and three kilometres take 22.5 of them. The ride costs 460 cents.
    expect(drawn(problem, { price: 0.0355 })).toEqual(['museum', 'far']);
    expect(drawn(problem, { price: 0.0365 })).toEqual(['museum', 'near']);
  });

  it('Given a trip of many days, When a long visit is worth more than lunch, Then nobody goes without lunch', () => {
    const city = { visits: [visit('villa', { minutes: 300, quality: 99 })], lunches: [lunch('poor', { quality: 1 })] };
    const problem = problemWith(['morning', 'lunch'], city);

    // The visit is worth 149 points and the lunch 21.
    expect(drawn(problem)).toEqual(['poor']);
    expect(drawn({ ...problem, weight: 20 })).toEqual(['poor']);
  });

  it.each([
    ['a great concert that ends', ['concert']],
    ['two great concerts that end', ['concert', 'opera']],
  ])('Given %s too late for dinner, When many mornings lead there, Then dinner comes first', (_, concerts) => {
    const alike = ['a', 'b', 'c', 'd'];
    const problem = problemWith(['breakfast', 'lunch', 'afternoon', 'dinner'], {
      breakfasts: alike.map(id => breakfast(`breakfast-${id}`)),
      lunches: alike.map(id => lunch(`lunch-${id}`)),
      visits: [visit('garden')],
      events: concerts.map(id => concert(id, { time: span('19:30', '22:00'), quality: 100 })),
    });

    // Each is worth forty points more than the garden, after each of the sixteen beginnings.
    expect(drawn(problem)).toEqual(['breakfast-a', 'lunch-a', 'garden', 'dinner']);
  });

  it('Given money that is worth a lot elsewhere, When a day is drawn, Then only the meals stay', () => {
    const problem = problemWith(['morning', 'lunch', 'evening'], LUNCHES);

    expect(drawn(problem)).toEqual(['museum', 'good', 'bar']);
    expect(drawn(problem, { price: 1000 })).toEqual(['cheap']);
  });

  it.each(['breakfast', 'lunch'] as const)(
    'Given a good %s they had on another day, When there is a poor one, Then they do not go back',
    part => {
      const city = {
        breakfasts: [breakfast('good', { quality: 100 }), breakfast('poor', { quality: 0 })],
        lunches: [lunch('good', { quality: 100 }), lunch('poor', { quality: 0 })],
      };
      const problem = problemWith([part], city);

      expect(drawn(problem)).toEqual(['good']);
      expect(drawn(problem, { seen: seenIn([choiceOf(problem, 'good')]) })).toEqual(['poor']);
    },
  );

  it.each([
    ['as much more as a lunch usually costs', 30, 'other'],
    ['more than that', 30.01, 'inn'],
  ])('Given a cheap inn, When only saving matters and another costs %s, Then it is: %s', (_, price, expected) => {
    // Of the three, the one in the middle costs 20: the inn is at 10, and they have been to both.
    const lunches = [lunch('inn', { price: 10 }), lunch('usual', { price: 20 }), lunch('other', { price })];
    const problem = problemWith(['lunch'], { lunches });
    const seen = seenIn([choiceOf(problem, 'inn'), choiceOf(problem, 'usual')]);

    expect(drawn(problem, { price: 1000, seen })).toEqual([expected]);
  });

  it('Given the only restaurant there is, When they were there on many days, Then they go back', () => {
    const problem = problemWith(['lunch'], { lunches: [lunch('inn', { quality: 1 })] });
    const seen = seenIn(Array.from({ length: 6 }, () => choiceOf(problem, 'inn')));

    expect(drawn(problem, { seen })).toEqual(['inn']);
    // Nobody goes without a meal, not even to save all they can.
    expect(drawn(problem, { price: 1000, seen })).toEqual(['inn']);
  });

  it('Given the only bar there is, When they were there on another evening, Then they do not go back', () => {
    const problem = problemWith(['dinner', 'evening'], {});

    expect(drawn(problem)).toEqual(['dinner', 'bar']);
    expect(drawn(problem, { seen: seenIn([choiceOf(problem, 'bar')]) })).toEqual(['dinner']);
  });

  it('Given a lunch beyond its share of the money, When a day is drawn, Then a cheaper one can be better', () => {
    const lunches = [lunch('dear', { price: 100, quality: 90 }), lunch('fair', { quality: 60 })];
    const problem = problemWith(['lunch'], { lunches });
    const { limits } = problem;

    // Of the 500 for a night and two lunches, each lunch can take 132. The dear one takes 200: it loses 81 points.
    expect(limits.parts.lunch).toBeCloseTo(13209, 0);
    expect(drawn(problem)).toEqual(['fair']);
    expect(drawn({ ...problem, limits: { ...limits, parts: { ...limits.parts, lunch: 20000 } } })).toEqual(['dear']);
  });

  it('Given only so much for a day, When it is drawn, Then the meal comes before the museum', () => {
    const problem = problemWith(['morning', 'lunch'], LUNCHES);

    expect(drawn(problem, { most: 8000 })).toEqual(['museum', 'good']);
    expect(drawn(problem, { most: 7999 })).toEqual(['museum', 'cheap']);
    expect(drawn(problem, { most: 3999 })).toEqual(['cheap']);
  });
});

describe('layDay', () => {
  it('Given some stops, When there is time for them, Then the day has them and no other', () => {
    const problem = problemWith(['morning', 'lunch', 'afternoon'], {});
    const day = layDay(problem, { day: firstDayOf(problem), stay: null, isLast: false }, [
      choiceOf(problem, 'museum'),
      choiceOf(problem, 'lunch'),
    ]);

    expect(day?.stops.map(({ choice: { place }, from, to }) => [place.id, from, to])).toEqual([
      ['museum', 600, 690],
      ['lunch', 780, 855],
    ]);
    expect(day?.cents).toBe(6000);
  });

  it('Given a place that is closed, or a part they did not ask for, When it is tried, Then there is no such day', () => {
    const problem = problemWith(['morning'], { visits: [visit('closed', { open: [] })] });
    const at = { day: firstDayOf(problem), stay: null, isLast: false };

    expect(layDay(problem, at, [choiceOf(problem, 'closed')])).toBeNull();
    expect(layDay(problem, at, [choice('evening', bar('bar'))])).toBeNull();
    expect(layDay(problem, at, [])?.stops).toEqual([]);
  });
});

describe('layTrip', () => {
  const FAR = { lunches: [lunch('lunch', { position: away(40) })] };

  it('Given the stops of two days, When the trip is laid, Then nobody goes back to sleep on the last one', () => {
    const problem = problemWith(['lunch'], FAR);
    const [bed] = problem.choices.stays;
    const stops = [choiceOf(problem, 'lunch')];
    const trip = layTrip(problem, bed ?? null, [stops, stops]);

    // There and back, and then only there.
    expect(trip?.days.map(({ rides }) => rides)).toEqual([2, 1]);
    expect(trip?.cents).toBe(9000 + 2 * 4000 + 3 * 460);
  });

  it('Given a day that cannot be, When the trip is laid, Then there is none', () => {
    const problem = problemWith(['lunch'], { lunches: [lunch('lunch', { open: [] })] });

    expect(layTrip(problem, null, [[choiceOf(problem, 'lunch')], []])).toBeNull();
    expect(layTrip(problem, null, [[], [choiceOf(problem, 'lunch')]])).toBeNull();
    expect(layTrip(problem, null, [])?.days).toHaveLength(2);
  });

  it('Given a dear stay, When the trip is laid with it, Then its nights are in the bill', () => {
    const problem = problemWith(['lunch'], {}, { stays: [stay('dear', { price: 120 })] });

    expect(layTrip(problem, problem.choices.stays[0] ?? null, [])?.cents).toBe(12000);
    expect(layTrip(problem, null, [])?.cents).toBe(0);
  });
});
