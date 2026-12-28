import { describe, expect, it } from 'vitest';
import { choicesFor } from '../../src/helpers/trip-choices.helper.ts';
import { unlikeTrips } from '../../src/helpers/unlike-trips.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { TripPlan, TripStop } from '../../src/models/trip-plan.model.ts';
import { bar, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { dayOffer, lunch, tripOffer, tripRequest } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'] as const;
const PARTS = ['lunch', 'dinner', 'evening'] as const;

const CHOICES = choicesFor(
  tripOffer({
    stays: [stay('rooms'), stay('hotel')],
    days: DATES.map(date =>
      dayOffer(date, {
        lunches: [lunch('trattoria'), lunch('sushi', { cuisine: 'japanese' })],
        dinners: [dinner('osteria'), dinner('sushi', { cuisine: 'japanese' }), dinner('curry', { cuisine: 'indian' })],
        bars: [bar('wine'), bar('beer', { categories: ['beer'] })],
      }),
    ),
  }),
  tripRequest({ stay: true, days: DATES.map(date => ({ date, ...span('9:00', '26:00'), parts: PARTS })) }),
);

/** A trip that somebody has already seen: only its places matter. */
function seen(bed: string | null, ...days: readonly Partial<Record<DayPart, string>>[]): TripPlan {
  const placeOf = (part: DayPart, id: string): TripStop['place'] => {
    const found = CHOICES.days[0]?.parts
      .find(other => other.part === part)
      ?.choices.find(({ place }) => place.id === id)?.place;

    if (found === undefined) {
      throw new Error(`There is no ${id} for the ${part}.`);
    }

    return found;
  };

  return {
    stay: CHOICES.stays.find(choice => choice.stay.id === bed)?.stay ?? null,
    stayCosts: [],
    days: days.map((stops, index) => ({
      date: DATES[index] ?? '',
      stops: PARTS.flatMap(part => {
        const id = stops[part];

        return id === undefined ? [] : [{ part, place: placeOf(part, id), from: 0, to: 0, way: null }];
      }),
      wayBack: null,
      missing: [],
      costs: [],
      total: 0,
    })),
    total: 0,
    ridesNotIncluded: false,
    balanced: true,
  };
}

/** What each place is worth on the second day, after some trips that were already proposed. */
function qualitiesAfter(...proposed: readonly TripPlan[]): Record<string, number> {
  const { days, stays } = unlikeTrips(CHOICES, proposed);
  const places = days[1]?.parts.flatMap(({ choices, part }) =>
    choices.map(({ place, quality }) => [`${part} ${place.id}`, quality] as const),
  );

  return Object.fromEntries([...stays.map(({ quality, stay: { id } }) => [id, quality] as const), ...(places ?? [])]);
}

const ELSEWHERE: TripStop = { part: 'lunch', place: lunch('closed'), from: 0, to: 0, way: null };

const AS_THEY_ARE = {
  rooms: 80,
  hotel: 80,
  'lunch trattoria': 80,
  'lunch sushi': 80,
  'dinner osteria': 80,
  'dinner sushi': 80,
  'dinner curry': 80,
  'evening wine': 60,
  'evening beer': 60,
};

describe('unlikeTrips', () => {
  it('Given no trip that was proposed, When the choices are prepared, Then they are as they were', () => {
    expect(qualitiesAfter()).toEqual(AS_THEY_ARE);
    expect(unlikeTrips(CHOICES, [])).toEqual(CHOICES);
  });

  it('Given a trip that was proposed, When the choices are prepared, Then its places and its styles are worth less', () => {
    const trip = seen('rooms', { lunch: 'trattoria', dinner: 'osteria' }, { lunch: 'sushi', evening: 'wine' });

    const after = Object.entries(qualitiesAfter(trip)).map(([place, quality]) => [place, Number(quality.toFixed(2))]);

    // A place that was there loses 100, or 200 where they eat, and a style 25 when all the meals were of that one: here
    // two of three were Italian and one was Japanese, so they lose 16.67 and 8.33. Its only drink was wine.
    expect(Object.fromEntries(after)).toEqual({
      ...AS_THEY_ARE,
      rooms: -20,
      'lunch trattoria': -136.67,
      'lunch sushi': -128.33,
      'dinner osteria': -136.67,
      'dinner sushi': -128.33,
      'evening wine': -65,
    });
  });

  it('Given two trips that were proposed, When the choices are prepared, Then what they lose adds up', () => {
    const [first, second] = [
      seen('rooms', { dinner: 'osteria' }),
      seen('rooms', { dinner: 'osteria' }, { dinner: 'curry' }),
    ];
    const after = qualitiesAfter(first, second);

    expect(after['rooms']).toBe(80 - 200);
    // Twice a place that they have seen. In the first trip all the meals were of that style, and in the second half.
    expect(after['dinner osteria']).toBe(80 - 400 - 25 - 12.5);
    expect(after['dinner curry']).toBe(80 - 200 - 12.5);
    expect(after['lunch trattoria']).toBe(80 - 25 - 12.5);
    expect(after['lunch sushi']).toBe(80);
  });

  it('Given a place that they went to twice, When the choices are prepared, Then that trip counts once', () => {
    expect(qualitiesAfter(seen(null, { dinner: 'osteria' }, { dinner: 'osteria' }))).toEqual({
      ...AS_THEY_ARE,
      'lunch trattoria': 55,
      'dinner osteria': 80 - 200 - 25,
    });
  });

  it('Given a trip with a place that is not there any more, When the others are prepared, Then it does not matter', () => {
    const trip = seen('rooms', { dinner: 'osteria', evening: 'wine' });
    const closed = { ...trip, days: trip.days.map(day => ({ ...day, stops: [...day.stops, ELSEWHERE] })) };

    expect(qualitiesAfter(closed)).toEqual(qualitiesAfter(trip));
  });

  it('Given a first trip with an evening out, When the others are prepared, Then they have one too', () => {
    const [first, second] = [
      seen('rooms', { lunch: 'sushi', evening: 'wine' }, { lunch: 'sushi' }),
      seen('hotel', { lunch: 'sushi' }, { lunch: 'sushi', evening: 'beer' }),
    ];
    const needed = unlikeTrips(CHOICES, [first, second]).days.map(({ parts }) =>
      parts.filter(part => part.needed).map(({ part }) => part),
    );

    // Only the first trip counts. The meals are needed anyway.
    expect(needed).toEqual([
      ['lunch', 'dinner', 'evening'],
      ['lunch', 'dinner'],
    ]);
  });
});
