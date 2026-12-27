import { describe, expect, it } from 'vitest';
import { proposeTrips } from '../../src/helpers/propose-trips.helper.ts';
import { settleTrip } from '../../src/helpers/settle-trip.helper.ts';
import { layTrip } from '../../src/helpers/trip-draw.helper.ts';
import { toTripPlan } from '../../src/helpers/trip-plan.helper.ts';
import type { SettledTrip } from '../../src/models/settled-trip.model.ts';
import type { TripPlan } from '../../src/models/trip-plan.model.ts';
import { at, concert, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { madeUpTrip } from '../fixtures/made-up-trip.fixture.ts';
import { plannedTrip } from '../fixtures/planned-trip.fixture.ts';
import { dayOffer, tripOffer, tripRequest } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11'];
const PARTS = ['dinner', 'evening'] as const;
const OFFER = tripOffer({
  stays: [stay('stay'), stay('other-stay')],
  days: DATES.map(date => dayOffer(date, { dinners: [dinner('dinner'), dinner('other')] })),
});
const REQUEST = tripRequest({
  stay: true,
  days: DATES.map(date => ({ date, ...span('9:00', '26:00'), parts: PARTS })),
});

/** The same trip, told again from its choices. */
function toldAgain({ problem, stay: bed, stops }: SettledTrip): TripPlan | null {
  const trip = layTrip(problem, bed, stops);

  return trip && toTripPlan(problem, trip);
}

/** The ids of what there is to choose from: the stays, and the places of the first day. */
function offered({ problem: { choices } }: SettledTrip): string[] {
  const places = choices.days[0]?.parts.flatMap(part => part.choices.map(({ place }) => place.id)) ?? [];

  return [...choices.stays.map(({ stay: { id } }) => id), ...places];
}

describe('settleTrip', () => {
  it('Given a trip, When it is seen as its choices, Then they are its places', () => {
    const settled = settleTrip(OFFER, REQUEST, plannedTrip(OFFER, REQUEST, [['other', 'bar'], ['dinner']]));

    expect(settled.stay?.stay.id).toBe('stay');
    expect(settled.stops.map(day => day.map(({ place }) => place.id))).toEqual([['other', 'bar'], ['dinner']]);
    expect(offered(settled)).toEqual(['stay', 'other-stay', 'dinner', 'other', 'bar']);
  });

  it('Given places nobody wants any more, When some are still in the trip, Then only the others are gone', () => {
    const plan = plannedTrip(OFFER, REQUEST, [['dinner'], []]);
    const without = ['dinner', 'other', 'stay', 'other-stay', 'bar'];

    expect(offered(settleTrip(OFFER, { ...REQUEST, without }, plan))).toEqual(['stay', 'dinner']);
  });

  it('Given a trip with a pizza, When they only want restaurants now, Then that stop is gone', () => {
    const pizza = dinner('pizza', { kind: 'pizza' });
    const offer = tripOffer({ days: DATES.map(date => dayOffer(date, { dinners: [dinner('dinner'), pizza] })) });
    const plan = plannedTrip(offer, REQUEST, [['pizza', 'bar'], ['dinner']]);
    const { stops } = settleTrip(offer, { ...REQUEST, dinnerKinds: ['restaurant'] }, plan);

    expect(stops.map(day => day.map(({ place }) => place.id))).toEqual([['bar'], ['dinner']]);
  });

  it('Given somebody who does not sleep there, When the trip is settled, Then it has no stay', () => {
    const request = { ...REQUEST, stay: false };

    expect(settleTrip(OFFER, request, plannedTrip(OFFER, request, [['dinner'], []])).stay).toBeNull();
  });

  it('Given a trip that was made for fewer days, When it is settled, Then the others are empty', () => {
    const plan = plannedTrip(OFFER, REQUEST, [['dinner'], ['other']]);

    expect(settleTrip(OFFER, REQUEST, { ...plan, days: plan.days.slice(0, 1) }).stops).toEqual([
      [expect.anything()],
      [],
    ]);
  });

  it('Given somebody who has dinner at eight, When one was moved, Then it stays where it is', () => {
    // On the second day the concert is at nine: dinner had to be at half past seven.
    const events = [concert('concert', { time: span('21:00', '22:30') })];
    const [first, second] = DATES.map((date, index) => dayOffer(date, index === 1 ? { events } : {}));
    const offer = tripOffer({ days: [first, second].filter(day => day !== undefined) });
    const moved = plannedTrip(offer, { ...REQUEST, dinnerAt: at('19:30') }, [['dinner'], ['dinner', 'concert']]);
    const asked = plannedTrip(offer, { ...REQUEST, dinnerAt: at('20:00') }, [['dinner'], []]);
    const plan = { ...asked, days: [...asked.days.slice(0, 1), ...moved.days.slice(1)] };
    const settled = settleTrip(offer, { ...REQUEST, dinnerAt: at('20:00') }, plan);
    const startsOf = (told: TripPlan | null): (number | undefined)[] =>
      told?.days.map(({ stops }) => stops[0]?.from) ?? [];

    expect(startsOf(toldAgain(settled))).toEqual([at('20:00'), at('19:30')]);
  });

  it('Given a day without a dinner, When there is a time for it, Then it is that one', () => {
    const asked = { ...REQUEST, dinnerAt: at('20:30') };
    const { problem } = settleTrip(OFFER, asked, plannedTrip(OFFER, asked, [[], ['dinner']]));
    const [exactly] = [{ earliest: at('20:30'), usual: at('20:30'), latest: at('20:30') }];

    expect(problem.choices.days.map(({ parts }) => parts.find(({ part }) => part === 'dinner')?.time)).toEqual([
      exactly,
      exactly,
    ]);
  });

  it.each(
    [null, at('20:15')].flatMap(dinnerAt =>
      Array.from({ length: 20 }, (_, index) => ({ dinnerAt, seed: 2000 + index })),
    ),
  )('Given made-up trip $seed with dinner at $dinnerAt, When it is settled, Then it is the same', given => {
    const { dinnerAt, seed } = given;
    const { offer, request } = madeUpTrip(seed, { days: 3, parts: 6, places: [2, 6] });
    const asked = { ...request, dinnerAt };
    const [plan = null] = proposeTrips(offer, asked);

    expect(plan && toldAgain(settleTrip(offer, asked, plan))).toEqual(plan);
  });
});
