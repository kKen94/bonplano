import { describe, expect, it } from 'vitest';
import { layTrip } from '../../src/helpers/trip-draw.helper.ts';
import { improve, withOtherStays } from '../../src/helpers/trip-improve.helper.ts';
import { problemFor } from '../../src/helpers/trip-problem.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { TripDraft } from '../../src/models/trip-draft.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripProblem } from '../../src/models/trip-problem.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'];

/** At this price nothing but saving matters: whatever gets better is for the money that is left. */
const SAVING = 1000;

/** What each day offers, and the same parts on all of them. */
function problemOf(
  parts: readonly DayPart[],
  cities: readonly Partial<DayOffer>[],
  { asked = {}, offer = {} }: { readonly asked?: Partial<TripRequest>; readonly offer?: Partial<TripOffer> } = {},
): TripProblem {
  return problemFor(
    tripOffer({ days: cities.map((city, index) => dayOffer(DATES[index] ?? '', city)), ...offer }),
    tripRequest({
      days: cities.map((_, index) => ({ date: DATES[index] ?? '', ...span('9:00', '26:00'), parts })),
      ...asked,
    }),
  );
}

/** A trip with these places on each day, good or bad. */
function tripWith(problem: TripProblem, places: readonly (readonly string[])[], bed: string | null = null): TripDraft {
  const stops = problem.choices.days.map(({ parts }, index) =>
    parts.flatMap(({ choices }) => choices.filter(({ place }) => places[index]?.includes(place.id))),
  );
  const trip = layTrip(problem, problem.choices.stays.find(({ stay: { id } }) => id === bed) ?? null, stops);

  if (trip === null) {
    throw new Error('There is no time for these places.');
  }

  return trip;
}

function placesOf({ days }: TripDraft): string[][] {
  return days.map(({ stops }) => stops.map(({ choice }) => choice.place.id));
}

describe('improve', () => {
  const DINNERS = {
    dinners: [
      dinner('cheap', { price: 10, quality: 30 }),
      dinner('fair', { price: 25, quality: 60 }),
      dinner('good', { price: 40, quality: 90 }),
    ],
  };

  it.each([
    [80, 'good'],
    [79.99, 'fair'],
    [50, 'fair'],
    [49.99, 'cheap'],
  ])('Given a cheap dinner, When there are %d to spend, Then it is: %s', (budget, expected) => {
    const problem = problemOf(['dinner'], [DINNERS], { asked: { budget } });

    expect(placesOf(improve(problem, tripWith(problem, [['cheap']]), SAVING))).toEqual([[expected]]);
  });

  it.each([
    ['a little', false, 'usual'],
    ['as much as they can', true, 'dear'],
  ])('Given money left, When they would spend %s, Then it goes where it does the most', (_, spendMore, expected) => {
    const dinners = [
      dinner('usual', { price: 30, quality: 90 }),
      dinner('other', { price: 30, quality: 20 }),
      dinner('dear', { price: 80, quality: 70 }),
    ];
    const problem = problemOf(['dinner'], [{ dinners }], { asked: { budget: 180, spendMore } });

    expect(placesOf(improve(problem, tripWith(problem, [['other']]), SAVING))).toEqual([[expected]]);
  });

  it('Given nine tenths of the money spent, When there is something better, Then dearer is not better anymore', () => {
    const dinners = [
      dinner('plain', { price: 46, quality: 50 }),
      dinner('better', { price: 47, quality: 60 }),
      dinner('dear', { price: 50, quality: 59 }),
    ];
    const problem = problemOf(['dinner'], [{ dinners }], { asked: { people: 1, budget: 50 } });

    expect(placesOf(improve(problem, tripWith(problem, [['plain']]), SAVING))).toEqual([['better']]);
  });

  it('Given two visits, When each is near the lunch of the other day, Then they swap', () => {
    const [north, south] = [away(20), away(0)];
    const visits = [visit('north', { position: north }), visit('south', { position: south })];
    const problem = problemOf(
      ['morning', 'lunch'],
      [
        { visits, lunches: [lunch('lunch-south', { position: south })] },
        { visits, lunches: [lunch('lunch-north', { position: north })] },
      ],
    );
    const start = tripWith(problem, [
      ['north', 'lunch-south'],
      ['south', 'lunch-north'],
    ]);

    // Each is taken: a day can have the other visit only when both days are put together again.
    expect(placesOf(improve(problem, start, 0))).toEqual([
      ['south', 'lunch-south'],
      ['north', 'lunch-north'],
    ]);
  });

  it('Given a museum that is open only on the first day, When it can take the place of another, Then they swap', () => {
    const [best, onlyFirst, poor] = [
      visit('best', { quality: 95 }),
      visit('only-first', { quality: 90 }),
      visit('poor', { quality: 20 }),
    ].map((place, index) => ({ ...place, position: { latitude: 45, longitude: 9 + index / 200 } }));
    const visits = [best, onlyFirst, poor].filter(place => place !== undefined);
    const problem = problemOf(
      ['morning'],
      [{ visits }, { visits: visits.map(place => (place === onlyFirst ? { ...place, open: [] } : place)) }],
    );
    const better = improve(problem, tripWith(problem, [['best'], ['poor']]), 0);

    // Neither day can get better alone.
    expect(placesOf(better)).toEqual([['only-first'], ['best']]);
  });

  it('Given the best trip there is, When it is gone through again, Then it is the same', () => {
    const problem = problemOf(['dinner'], [DINNERS]);
    const trip = tripWith(problem, [['good']]);

    expect(improve(problem, trip, 0)).toBe(trip);
  });

  describe('Given a poor stay', () => {
    const asked = { stay: true, budget: 160 };
    const bedAfter = (stays: TripOffer['stays'], changes: Partial<TripRequest> = {}): string | undefined => {
      const problem = problemOf(['dinner'], [{}, {}], {
        offer: { stays },
        asked: {
          ...asked,
          days: DATES.map((date, index) => ({
            date,
            ...span('9:00', '26:00'),
            parts: index === 0 ? (['dinner'] as const) : [],
          })),
          ...changes,
        },
      });

      return improve(problem, tripWith(problem, [['dinner'], []], 'poor'), SAVING).stay?.stay.id;
    };
    const poor = stay('poor', { price: 60, quality: 50 });

    it('When the money left pays for a better one, Then it is the best that fits', () => {
      const stays = [poor, stay('good', { quality: 70 }), stay('dear', { price: 90.01, quality: 99 })];

      // With dinner, the good one takes all of the 160.
      expect(bedAfter(stays)).toBe('good');
      expect(bedAfter(stays, { budget: 159.99 })).toBe('poor');
    });

    it('When there are a dozen better ones, Then it is the best of them, wherever it is in the list', () => {
      const better = Array.from({ length: 12 }, (_, index) =>
        stay(`better-${String(index)}`, { price: 60, quality: 60 + index }),
      );

      expect(bedAfter([poor, ...better])).toBe('better-11');
      expect(bedAfter([...better.toReversed(), poor])).toBe('better-11');
    });
  });
});

describe('withOtherStays', () => {
  it('Given a trip without a night, When other stays are looked for, Then there is none', () => {
    const problem = problemOf(['dinner'], [{}]);

    expect(withOtherStays(problem, tripWith(problem, [['dinner']]))).toEqual([]);
  });
});
