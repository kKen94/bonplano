import { describe, expect, it } from 'vitest';
import { proposeTrips } from '../../src/helpers/propose-trips.helper.ts';
import { nightsThatFit, smallestTripBudget, suggestBiggerTripBudget } from '../../src/helpers/suggest-trips.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { BiggerBudget } from '../../src/models/suggestion.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripPlan } from '../../src/models/trip-plan.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, bar, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { madeUpTrip } from '../fixtures/made-up-trip.fixture.ts';
import { dayOffer, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11', '2026-10-12', '2026-10-13'];

interface Given {
  readonly city?: Partial<DayOffer>;
  readonly offer?: Partial<TripOffer>;
  readonly asked?: Partial<TripRequest>;
  /** The parts of each day. On the last day they leave. */
  readonly days: readonly (readonly DayPart[])[];
}

function ask({ asked = {}, city = {}, days, offer = {} }: Given): { offer: TripOffer; request: TripRequest } {
  return {
    offer: tripOffer({ days: DATES.map(date => dayOffer(date, city)), ...offer }),
    request: tripRequest({
      stay: days.length > 1,
      days: days.map((parts, index) => ({ date: DATES[index] ?? '', ...span('9:00', '26:00'), parts })),
      ...asked,
    }),
  };
}

function firstOf(offer: TripOffer, request: TripRequest): TripPlan | null {
  return proposeTrips(offer, request).next().value ?? null;
}

describe('suggestBiggerTripBudget', () => {
  function suggest(given: Given, budget: number): BiggerBudget<TripPlan> | null {
    const { offer, request } = ask({ ...given, asked: { ...given.asked, budget } });

    return suggestBiggerTripBudget(offer, request, firstOf(offer, request));
  }

  describe('Given a dinner at a table for 70 and one in the street for 16', () => {
    const DINNERS: Given = {
      days: [['dinner']],
      city: { dinners: [dinner('table'), dinner('street', { kind: 'street-food', price: 8 })] },
    };

    it.each([
      ['there is already enough for the table', 70, null],
      ['a little more is enough for the table', 69, 70],
      ['thirty per cent more is just enough', 54, 70],
      ['thirty per cent more is a few cents short', 53.8, null],
      ['thirty per cent more is not enough', 53, null],
    ])('When %s, Then the app says so or not', (_, budget, expected) => {
      expect(suggest(DINNERS, budget)?.budget ?? null).toBe(expected);
    });

    it('When there is no table in the whole city, Then no money can help', () => {
      const city = { dinners: [dinner('street', { kind: 'street-food', price: 8 })] };

      expect(suggest({ ...DINNERS, city }, 54)).toBeNull();
    });
  });

  it('Given a city with no tables, When only the drink is missing, Then a little more pays for that', () => {
    const city = {
      dinners: [dinner('street', { kind: 'street-food', price: 8 })],
      bars: [bar('kiosk', { price: 4 })],
    };

    expect(suggest({ days: [['dinner', 'evening']], city }, 20)?.budget).toBe(24);
  });

  it('Given a trip that goes without nothing, When a dearer dinner would be better, Then nothing is suggested', () => {
    const city = { dinners: [dinner('dinner'), dinner('dearer', { price: 45, quality: 99 })] };

    expect(suggest({ days: [['dinner']], city }, 75)).toBeNull();
  });

  it('Given a dinner without a drink after it, When a tenth more pays for both, Then that is suggested', () => {
    const suggestion = suggest({ days: [['dinner', 'evening']] }, 100);

    expect(suggestion?.budget).toBe(110);
    expect(suggestion?.plan.days[0]?.stops.map(({ place }) => place.id)).toEqual(['dinner', 'bar']);
    expect(suggestion?.plan.days[0]?.missing).toEqual([]);
  });

  it('Given a budget that nothing fits, When a little more is enough, Then it is what the trip costs', () => {
    const city = { dinners: [dinner('dinner', { price: 35.2 })] };

    expect(suggest({ days: [['dinner']], city }, 60)).toMatchObject({ budget: 71, plan: { total: 70.4 } });
  });

  it('Given nowhere to sleep, When more money is looked for, Then none is enough', () => {
    expect(suggest({ days: [['dinner'], []], offer: { stays: [] } }, 200)).toBeNull();
  });

  describe('Given a stay that takes too much of the money', () => {
    const DEAR_STAY: Given = {
      days: [['dinner'], []],
      city: { dinners: [dinner('cheap', { price: 5 }), dinner('good', { price: 17.5, quality: 95 })] },
    };

    it('When a fifth more is for a better dinner, Then the trip is on one level', () => {
      // The stay can take 80 in a hundred, and a little more: it is 90 of 104. With 105 the cheap dinner would do, but
      // that trip costs 100: it is no reason to spend more. The good dinner makes 125.
      const suggestion = suggest(DEAR_STAY, 104);

      expect(suggestion?.budget).toBe(125);
      expect(suggestion?.plan.balanced).toBe(true);
      expect(suggestion?.plan.days[0]?.stops[0]?.place.id).toBe('good');
    });

    it('When the only dinner is cheap, Then more money does not help', () => {
      const city = { dinners: [dinner('cheap', { price: 5 })] };
      const { offer, request } = ask({ ...DEAR_STAY, city, asked: { budget: 104 } });

      expect(firstOf(offer, request)?.balanced).toBe(false);
      expect(suggest({ ...DEAR_STAY, city }, 104)).toBeNull();
    });
  });

  it.each(Array.from({ length: 25 }, (_, index) => 4000 + index))(
    'Given made-up trip %i, When more is suggested, Then the trip is worth it, and costs what it says',
    seed => {
      const { offer, request } = madeUpTrip(seed, { days: 2, parts: 6, places: [2, 6] });
      const best = firstOf(offer, request);
      const suggestion = suggestBiggerTripBudget(offer, request, best);
      const missing = (plan: TripPlan | null): number => {
        return plan === null ? Number.POSITIVE_INFINITY : plan.days.flatMap(day => day.missing).length;
      };
      const isTrue =
        suggestion === null ||
        (suggestion.budget > request.budget &&
          suggestion.budget <= Math.ceil(request.budget * 1.3) &&
          suggestion.plan.total <= suggestion.budget &&
          suggestion.plan.balanced &&
          missing(suggestion.plan) <= missing(best));

      expect(isTrue).toBe(true);
    },
  );
});

describe('smallestTripBudget', () => {
  it('Given a budget that is too small, When the least is asked for, Then it is a whole amount that is enough', () => {
    const stays = [stay('near', { price: 90.4 }), stay('far', { price: 90, position: away(40) })];
    const leastWith = (budget: number): { least: number | null; first: TripPlan | null } => {
      const { offer, request } = ask({ days: [['dinner', 'evening'], []], offer: { stays }, asked: { budget } });

      return { least: smallestTripBudget(offer, request), first: firstOf(offer, request) };
    };

    // The near stay and a dinner: 160.4. A drink is not needed, and the far stay takes two rides.
    expect(leastWith(100)).toEqual({ least: 161, first: null });
    expect(leastWith(160).first).toBeNull();
    expect(leastWith(161).first?.total).toBe(160.4);
  });

  it('Given an afternoon with nothing free, When the least is asked for, Then it is the cheapest visit', () => {
    const visits = [visit('museum'), visit('villa', { price: 8 })];
    const { offer, request } = ask({ days: [['afternoon']], city: { visits }, asked: { budget: 10 } });

    expect(smallestTripBudget(offer, request)).toBe(16);
  });

  it.each<[string, Given]>([
    ['nowhere to sleep', { days: [['dinner'], []], offer: { stays: [] } }],
    ['nothing to do', { days: [['evening']], city: { bars: [bar('closed', { open: [] })] } }],
  ])('Given a city with %s, When the least is asked for, Then no budget is enough', (_, given) => {
    const { offer, request } = ask(given);

    expect(smallestTripBudget(offer, request)).toBeNull();
  });
});

describe('nightsThatFit', () => {
  /** How many of three nights fit: each is 90 and a dinner is 70, and before they leave they have breakfast for 10. */
  function nightsWith(budget: number, given: Partial<Given> = {}): number {
    const { offer, request } = ask({ days: [['dinner'], ['dinner'], ['dinner'], ['breakfast']], ...given });

    return nightsThatFit(offer, { ...request, budget });
  }

  it.each([
    [489, 2],
    [330, 2],
    [329, 1],
    [170, 1],
    [169, 0],
  ])('Given three nights for 490, When there are only %i, Then the nights that fit are %i', (budget, expected) => {
    expect(nightsWith(budget)).toBe(expected);
  });

  it('Given nowhere to sleep, When the nights are counted, Then there is none', () => {
    expect(nightsWith(329, { offer: { stays: [] } })).toBe(0);
  });

  it('Given a single day, or a single night, When the nights are counted, Then no shorter trip has one', () => {
    expect(nightsWith(100, { days: [['dinner']] })).toBe(0);
    expect(nightsWith(100, { days: [['dinner'], ['breakfast']] })).toBe(0);
  });
});
