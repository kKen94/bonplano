import { describe, expect, it } from 'vitest';
import { proposeTrips } from '../../src/helpers/propose-trips.helper.ts';
import { swapStay, swapStop } from '../../src/helpers/swap-in-trip.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripPlan } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, bar, concert, span, stay } from '../fixtures/evening.fixture.ts';
import { madeUpTrip } from '../fixtures/made-up-trip.fixture.ts';
import { plannedTrip } from '../fixtures/planned-trip.fixture.ts';
import { brokenRules } from '../fixtures/trip-rules.fixture.ts';
import { dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'] as const;
const [FIRST, LAST] = DATES;

interface Given {
  readonly city?: Partial<DayOffer>;
  readonly offer?: Partial<TripOffer>;
  readonly asked?: Partial<TripRequest>;
  readonly parts?: readonly DayPart[];
}

/** What somebody asked for, and the trip of two days that they are looking at. */
function lookingAt(
  places: readonly (readonly string[])[],
  { asked = {}, city = {}, offer = {}, parts = ['morning', 'lunch', 'dinner', 'evening'] }: Given,
): { offer: TripOffer; request: TripRequest; plan: TripPlan } {
  const there = tripOffer({ days: DATES.map(date => dayOffer(date, city)), ...offer });
  const request = tripRequest({
    budget: 1000,
    days: DATES.map(date => ({ date, ...span('9:00', '26:00'), parts })),
    ...asked,
  });

  return { offer: there, request, plan: plannedTrip(there, request, places) };
}

function placesOf(plans: readonly TripPlan[]): string[][][] {
  return plans.map(({ days }) => days.map(({ stops }) => stops.map(({ place }) => place.id)));
}

describe('swapStop', () => {
  function swap(given: ReturnType<typeof lookingAt>, date: string, placeId: string): string[][][] {
    return placesOf(swapStop(given.offer, given.request, given.plan, date, placeId));
  }

  it('Given many other places, When one is changed, Then the best six are offered, and the rest stays', () => {
    const lunches = Array.from({ length: 9 }, (_, index) => lunch(`l${index}`, { quality: 10 * index }));
    const given = lookingAt([['museum', 'l8', 'dinner'], ['garden']], { city: { lunches } });

    expect(swap(given, FIRST, 'l8')).toEqual(
      ['l7', 'l6', 'l5', 'l4', 'l3', 'l2'].map(id => [['museum', id, 'dinner'], ['garden']]),
    );
  });

  it('Given a place that is there on two days, When it is changed on one, Then it stays on the other', () => {
    const given = lookingAt([['inn'], ['inn']], { city: { lunches: [lunch('inn'), lunch('other')] } });

    expect(swap(given, LAST, 'inn')).toEqual([[['inn'], ['other']]]);
  });

  it('Given a place that is there on another day, When a stop is changed, Then it is not offered', () => {
    const lunches = ['inn', 'other', 'third'].map(id => lunch(id));

    expect(swap(lookingAt([['inn'], ['other']], { city: { lunches } }), FIRST, 'inn')).toEqual([
      [['third'], ['other']],
    ]);
  });

  it('Given a village with two inns, When there is one on each day, Then the other is better than nothing', () => {
    const lunches = ['inn', 'other'].map(id => lunch(id));

    expect(swap(lookingAt([['inn'], ['other']], { city: { lunches } }), FIRST, 'inn')).toEqual([
      [['other'], ['other']],
    ]);
  });

  it('Given a bar that is there on another evening, When a drink is changed, Then nobody goes there twice', () => {
    const bars = ['wine', 'beer'].map(id => bar(id));

    expect(swap(lookingAt([['wine'], ['beer']], { city: { bars } }), FIRST, 'wine')).toEqual([]);
  });

  it('Given a dearer place, When it does not fit in the budget any more, Then it is not offered', () => {
    const city = { lunches: [lunch('lunch'), lunch('dearer', { price: 25 })] };
    const offeredWith = (budget: number): string[][][] =>
      swap(lookingAt([['lunch'], []], { city, asked: { budget } }), FIRST, 'lunch');

    expect(offeredWith(50)).toEqual([[['dearer'], []]]);
    expect(offeredWith(49.99)).toEqual([]);
  });

  it('Given a place that was closed, When it is changed, Then no place they do not want is offered', () => {
    const lunches = ['closed', 'other', 'disliked'].map(id => lunch(id));
    const given = lookingAt([['closed'], []], { city: { lunches } });
    const request = { ...given.request, without: ['closed', 'disliked'] };

    expect(swap({ ...given, request }, FIRST, 'closed')).toEqual([[['other'], []]]);
  });

  it('Given a museum, When it is changed, Then no visit of another day is offered', () => {
    const visits = [visit('museum'), visit('garden', { position: away(10) }), visit('villa', { position: away(-10) })];
    const given = lookingAt([['museum'], ['garden']], { city: { visits } });

    expect(swap(given, FIRST, 'museum')).toEqual([[['villa'], ['garden']]]);
  });

  it('Given a place there is no time for, When a stop is changed, Then it is not offered', () => {
    const lunches = [lunch('lunch'), lunch('late', { open: [span('16:00', '23:00')] })];

    expect(swap(lookingAt([['lunch'], []], { city: { lunches } }), FIRST, 'lunch')).toEqual([]);
  });

  it.each([
    ['another day', LAST, 'lunch'],
    ['a place that is not there', FIRST, 'inn'],
    ['a day that is not there', '2026-12-25', 'lunch'],
  ])('Given a trip, When %s is to be changed, Then nothing is offered', (_, date, placeId) => {
    const city = { lunches: [lunch('lunch'), lunch('inn')] };

    expect(swap(lookingAt([['lunch'], []], { city }), date, placeId)).toEqual([]);
  });

  describe('Given an evening with a concert and then a drink', () => {
    // Between dinner and the concert there are 45 minutes: a drink can be that short. The early bar closes before eleven.
    const events = [concert('concert', { time: span('22:15', '23:00') })];
    const bars = [
      bar('late', { open: [span('23:00', '27:00')] }),
      bar('early', { open: [span('17:00', '22:45')], quality: 50 }),
      bar('later', { open: [span('23:00', '27:00')], quality: 40 }),
    ];
    const given = lookingAt([['dinner', 'concert', 'late'], []], { city: { bars, events } });

    it('When the drink is changed, Then it can also come before the concert', () => {
      expect(swap(given, FIRST, 'late')).toEqual([
        [['dinner', 'early', 'concert'], []],
        [['dinner', 'concert', 'later'], []],
      ]);
    });

    it('When a bar is open before and after it, Then the evening is the better of the two', () => {
      const always = { ...given.offer, days: [dayOffer(FIRST, { bars: [...bars, bar('always')], events })] };

      // With a drink before the concert there is nothing to wait for.
      expect(swap({ ...given, offer: always }, FIRST, 'late')[0]).toEqual([['dinner', 'always', 'concert'], []]);
    });
  });

  it.each(Array.from({ length: 20 }, (_, index) => 3000 + index))(
    'Given made-up trip %i, When any stop is changed, Then the trip keeps all the rules, and only that stop is new',
    seed => {
      const { offer, request } = madeUpTrip(seed, { days: 3, parts: 6, places: [2, 6] });
      const trips = [...proposeTrips(offer, request)].slice(0, 1).flatMap(plan =>
        plan.days.flatMap(({ date, stops }) =>
          stops.flatMap(({ place }) =>
            swapStop(offer, request, plan, date, place.id).map(next => ({
              broken: brokenRules(next, request),
              isNew: next.days
                .flatMap(day => day.stops)
                .filter(stop => {
                  return !plan.days
                    .find(day => day.stops.some(other => other.place.id === stop.place.id && other.part === stop.part))
                    ?.stops.some(other => other.place.id === stop.place.id);
                }).length,
            })),
          ),
        ),
      );

      expect(trips.flatMap(({ broken }) => broken)).toEqual([]);
      expect(trips.every(({ isNew }) => isNew <= 1)).toBe(true);
    },
  );
});

describe('swapStay', () => {
  const STAYS = [
    stay('now'),
    stay('good', { quality: 90 }),
    stay('better', { quality: 95 }),
    stay('disliked', { quality: 99 }),
    stay('dear', { quality: 100, price: 500 }),
  ];

  it('Given other stays, When theirs is changed, Then the best within the budget come first', () => {
    const { offer, plan, request } = lookingAt([['museum', 'dinner'], ['lunch']], {
      offer: { stays: STAYS },
      asked: { stay: true, budget: 500 },
    });
    const trips = swapStay(offer, { ...request, without: ['disliked'] }, plan);

    expect(trips.map(trip => trip.stay?.id)).toEqual(['better', 'good']);
    expect(placesOf(trips)).toEqual([
      [['museum', 'dinner'], ['lunch']],
      [['museum', 'dinner'], ['lunch']],
    ]);
  });

  it('Given somebody who does not sleep there, When there are stays, Then none is offered', () => {
    const { offer, plan, request } = lookingAt([['museum'], []], { offer: { stays: STAYS } });

    expect(swapStay(offer, request, plan)).toEqual([]);
  });
});
