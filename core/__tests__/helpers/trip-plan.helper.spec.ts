import { describe, expect, it } from 'vitest';
import { placesIn } from '../../src/helpers/trip-plan.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripPlan } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, charge, concert, dinner, rate, span, stay } from '../fixtures/evening.fixture.ts';
import { plannedTrip } from '../fixtures/planned-trip.fixture.ts';
import { ALL_PARTS, dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'] as const;
const HERE = { minutesOnFoot: 0, ride: false };

interface Given {
  readonly city?: Partial<DayOffer>;
  readonly offer?: Partial<TripOffer>;
  readonly asked?: Partial<TripRequest>;
  readonly parts?: readonly DayPart[];
}

/** A trip of two days with these stops, told as the app does. */
function planWith(
  stops: readonly (readonly string[])[],
  { asked = {}, city = {}, offer = {}, parts = ALL_PARTS }: Given = {},
): TripPlan {
  return plannedTrip(
    tripOffer({ days: DATES.map(date => dayOffer(date, city)), ...offer }),
    tripRequest({ days: DATES.map(date => ({ date, ...span('9:00', '26:00'), parts })), stay: true, ...asked }),
    stops,
  );
}

describe('toTripPlan', () => {
  it('Given a trip of two days, When it is told, Then it has its times, its ways and its bill', () => {
    const tax = charge({ mostNights: 1 });
    const plan = planWith([['museum', 'dinner', 'bar'], ['breakfast']], {
      offer: { stays: [stay('stay', { charges: [tax] })] },
      parts: ['breakfast', 'morning', 'dinner', 'evening'],
    });
    const [first, last] = tripOffer().days;

    expect(plan).toEqual({
      stay: stay('stay', { charges: [tax] }),
      stayCosts: [
        { name: 'price', placeId: 'stay', amount: 90, estimated: false },
        { name: 'tourist-tax', placeId: 'stay', amount: 6, estimated: false },
      ],
      days: [
        {
          date: '2026-10-10',
          stops: [
            { part: 'morning', place: first?.visits[0], ...span('10:00', '11:30'), way: HERE },
            { part: 'dinner', place: first?.dinners[0], ...span('20:00', '21:30'), way: HERE },
            { part: 'evening', place: first?.bars[0], ...span('21:30', '22:45'), way: HERE },
          ],
          wayBack: HERE,
          missing: ['breakfast'],
          costs: [
            { name: 'price', placeId: 'museum', amount: 20, estimated: false },
            { name: 'price', placeId: 'dinner', amount: 70, estimated: false },
            { name: 'price', placeId: 'bar', amount: 40, estimated: false },
          ],
          total: 130,
        },
        {
          date: '2026-10-11',
          stops: [{ part: 'breakfast', place: last?.breakfasts[0], ...span('9:00', '9:45'), way: HERE }],
          // They leave.
          wayBack: null,
          missing: ['morning', 'dinner', 'evening'],
          costs: [{ name: 'price', placeId: 'breakfast', amount: 10, estimated: false }],
          total: 10,
        },
      ],
      total: 236,
      ridesNotIncluded: false,
      balanced: true,
    });
  });

  it('Given somebody who does not sleep there, When a day is told, Then it starts at its first stop', () => {
    const city = { lunches: [lunch('lunch', { position: away(12) })] };
    const plan = planWith([['museum', 'lunch']], { city, asked: { stay: false } });

    expect(plan.stay).toBeNull();
    expect(plan.stayCosts).toEqual([]);
    expect(plan.days[0]?.stops.map(({ way }) => way)).toEqual([null, { minutesOnFoot: 12, ride: false }]);
    expect(plan.days[0]?.wayBack).toBeNull();
  });

  it('Given an empty day, When it is told, Then nobody goes anywhere', () => {
    expect(planWith([[], []]).days[0]).toMatchObject({ stops: [], wayBack: null, costs: [], total: 0 });
  });

  describe('Given places too far to walk', () => {
    const city = { visits: [visit('villa', { position: away(40) })] };
    const stops = [['villa', 'lunch']];

    it('When the day is told, Then the rides of everybody have a line in its bill', () => {
      const plan = planWith(stops, { city });
      const [day] = plan.days;

      expect(day?.stops.map(({ way }) => way)).toEqual([
        { minutesOnFoot: 40, ride: true },
        { minutesOnFoot: 40, ride: true },
      ]);
      // Two rides, for two people, at 2.30.
      expect(day?.costs.at(-1)).toEqual({ name: 'rides', placeId: null, amount: 9.2, estimated: true });
      expect(day?.total).toBeCloseTo(69.2, 10);
      expect(plan.total).toBeCloseTo(159.2, 10);
      expect(plan.ridesNotIncluded).toBe(false);
    });

    it('When nobody knows the fare, Then the total is without them, and the trip says so', () => {
      const plan = planWith(stops, { city, offer: { rideFare: null } });

      expect(plan.days[0]?.costs.map(({ name }) => name)).toEqual(['price', 'price']);
      expect(plan.total).toBe(150);
      expect(plan.ridesNotIncluded).toBe(true);
      expect(planWith([['lunch']], { offer: { rideFare: null } }).ridesNotIncluded).toBe(false);
    });
  });

  it('Given an evening with a concert and a drink, When it is told, Then both are of the evening', () => {
    const plan = planWith([['dinner', 'concert', 'bar']], { city: { events: [concert('concert')] } });

    expect(plan.days[0]?.stops.map(({ part, place }) => `${part} ${place.id}`)).toEqual([
      'dinner dinner',
      'evening concert',
      'evening bar',
    ]);
  });

  it('Given a dear bed and a cheap dinner, When the trip is told, Then it says that they are not on one level', () => {
    const levelWith = (price: number): boolean =>
      planWith([['dinner']], {
        asked: { budget: 300 },
        offer: { stays: [stay('stay', { price })] },
        city: { dinners: [dinner('dinner', { charges: [charge({ rates: [rate({ fixed: 1 })] })] })] },
        parts: ['dinner'],
      }).balanced;

    expect(levelWith(100)).toBe(true);
    expect(levelWith(228)).toBe(false);
  });
});

describe('placesIn', () => {
  it('Given a trip, When its places are listed, Then the stay is the first', () => {
    expect(placesIn(planWith([['museum', 'dinner'], ['breakfast']]))).toEqual([
      'stay',
      'museum',
      'dinner',
      'breakfast',
    ]);
    expect(placesIn(planWith([['museum']], { asked: { stay: false } }))).toEqual(['museum']);
  });
});
