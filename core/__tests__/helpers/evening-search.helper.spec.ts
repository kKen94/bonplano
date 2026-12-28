import { describe, expect, it } from 'vitest';
import { buildPools } from '../../src/helpers/evening-pools.helper.ts';
import { bestEvening, leastCents } from '../../src/helpers/evening-search.helper.ts';
import type { EveningOffer } from '../../src/models/evening-offer.model.ts';
import type { EveningPlan } from '../../src/models/evening-plan.model.ts';
import type { EveningTerms } from '../../src/models/evening-problem.model.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import { at, away, bar, concert, dinner, offer, request, span, stay } from '../fixtures/evening.fixture.ts';
import { madeUpCity } from '../fixtures/made-up-city.fixture.ts';

const TERMS: EveningTerms = {
  people: 2,
  start: at('20:00'),
  budget: 20000,
  rideFare: { amount: 2.3, estimated: true },
  worthSpending: 1.5,
  unspentWeight: 1,
  imbalanceWeight: 6,
};

function best(
  city: Partial<EveningOffer>,
  terms: Partial<EveningTerms> = {},
  asked: Partial<EveningRequest> = {},
): EveningPlan | null {
  return bestEvening(buildPools(offer(city), request(asked)), { ...TERMS, ...terms });
}

describe('bestEvening', () => {
  it('Given one evening for exactly the budget, When it is found, Then it has its times, its ways and its bill', () => {
    const here = { minutesOnFoot: 0, ride: false };

    expect(best({})).toEqual({
      stay: stay('stay'),
      stops: [
        { place: dinner('dinner'), ...span('20:00', '21:30'), way: here },
        { place: bar('bar'), ...span('21:30', '22:45'), way: here },
      ],
      wayBack: here,
      costs: [
        { name: 'price', placeId: 'stay', amount: 90, estimated: false },
        { name: 'price', placeId: 'dinner', amount: 70, estimated: false },
        { name: 'price', placeId: 'bar', amount: 40, estimated: false },
      ],
      total: 200,
      ridesNotIncluded: false,
      balanced: true,
      score: 220,
    });
  });

  it('Given an evening without a stay, When it is found, Then it starts at its first stop', () => {
    const city = { bars: [bar('bar', { position: away(12) })] };
    const plan = best(city, { budget: 11000 }, { parts: ['dinner', 'night-out'] });

    expect(plan?.stay).toBeNull();
    expect(plan?.wayBack).toBeNull();
    expect(plan?.stops.map(({ way }) => way)).toEqual([null, { minutesOnFoot: 12, ride: false }]);
    expect(plan?.score).toBeCloseTo(80 + 60, 10);
  });

  describe('Given an evening worth 220 points', () => {
    it.each<[string, Partial<EveningOffer>, Partial<EveningTerms>, number]>([
      ['leaves a tenth of the budget', {}, { budget: 22222 }, 220],
      // A tenth of 250 can be left: the other 25 euros are 12.5 hundredths of the 200 that it usually costs there.
      ['leaves a fifth of the budget', {}, { budget: 25000 }, 220 - 12.5],
      [
        'leaves a fifth of the budget, to somebody who would rather spend it',
        {},
        { budget: 25000, unspentWeight: 3 },
        220 - 37.5,
      ],
      // Nobody expects it to cost more than 300, one and a half times as usual: 70 are missing to nine tenths of it.
      ['leaves a fortune', {}, { budget: 400_000 }, 220 - 35],
      [
        'leaves a fortune, where three times as usual is worth it',
        {},
        { budget: 400_000, worthSpending: 3 },
        220 - 170,
      ],
      // The first 1.5 km are free, and here they are 1.5 to the bar and 1.5 back.
      ['has a bar twenty minutes away', { bars: [bar('bar', { position: away(20) })] }, {}, 205],
      // Ten minutes to dinner, twenty to the bar and thirty back: 1.5 km and 2.25, not the ten minutes too.
      [
        'has the bar on the other side of dinner',
        { stays: [stay('stay', { position: away(10) })], bars: [bar('bar', { position: away(-20) })] },
        {},
        197.5,
      ],
      // 150 of 260 is 57.7 in a hundred for the stay, which can take 55.
      ['has a dear stay', { stays: [stay('stay', { price: 150 })] }, { budget: 26000 }, 220 - 6 * (150 / 2.6 - 55)],
    ])('When it %s, Then it loses what that costs', (_, city, terms, score) => {
      expect(best(city, terms)?.score).toBeCloseTo(score, 2);
    });

    it('When it has a concert that starts an hour after dinner, Then half an hour of the wait counts', () => {
      const events = [concert('concert', { time: span('22:30', '24:00') })];

      // 20 points more than a bar because it happens only once, less a fifth of a point for each of 30 minutes.
      expect(best({ bars: [], events })?.score).toBeCloseTo(240 - 6, 10);
    });
  });

  it.each([
    ['a part takes too much of the money', 150, false],
    ['no part takes too much', 90, true],
  ])('Given an evening where %s, When it is found, Then it says so', (_, price, balanced) => {
    expect(best({ stays: [stay('stay', { price })] }, { budget: 26000 })?.balanced).toBe(balanced);
  });

  describe('Given a stay too far to walk', () => {
    const far = { stays: [stay('far', { position: away(-40) })] };

    it('When the evening is found, Then there is a ride to go and one to come back, for everybody', () => {
      const plan = best(far, { budget: 21000 });

      expect(plan?.stops[0]?.way).toEqual({ minutesOnFoot: 40, ride: true });
      expect(plan?.wayBack).toEqual({ minutesOnFoot: 40, ride: true });
      expect(plan?.costs.at(-1)).toEqual({ name: 'rides', placeId: null, amount: 9.2, estimated: true });
      expect(plan?.total).toBe(209.2);
      expect(plan?.ridesNotIncluded).toBe(false);
    });

    it('When the rides go beyond the budget, Then the evening cannot be done', () => {
      expect(best(far, { budget: 20919 })).toBeNull();
      expect(best(far, { budget: 20920 })).not.toBeNull();
    });

    it('When only the way back is too far, Then there is only one ride', () => {
      const city = { stays: [stay('stay', { position: away(-20) })], bars: [bar('bar', { position: away(20) })] };
      const plan = best(city, { budget: 21000 });

      expect(plan?.stops[0]?.way).toEqual({ minutesOnFoot: 20, ride: false });
      expect(plan?.wayBack).toEqual({ minutesOnFoot: 40, ride: true });
      expect(plan?.total).toBe(204.6);
    });

    it('When nobody knows the fare, Then the total is without the rides, and the evening says so', () => {
      const plan = best(far, { rideFare: null });

      expect(plan?.total).toBe(200);
      expect(plan?.costs.map(({ name }) => name)).toEqual(['price', 'price', 'price']);
      expect(plan?.ridesNotIncluded).toBe(true);
      expect(best({}, { rideFare: null })?.ridesNotIncluded).toBe(false);
    });

    it('When the rides are dear, Then they count as money spent on the stay', () => {
      const plan = best(far, { rideFare: { amount: 20, estimated: false }, budget: 28000 });

      // 90 and 80 for the rides are 170 of 280, and a stay can take 55 in a hundred. The walk would be 3 km.
      expect(plan?.balanced).toBe(false);
      expect(plan?.score).toBeCloseTo(220 - 6 * (170 / 2.8 - 55) - 15, 2);
    });

    it('When the rides are what uses the budget up, Then the dinner that goes with them is found', () => {
      const dinners = [dinner('cheap', { price: 15 }), dinner('dear', { price: 35, quality: 79 })];
      const city = {
        stays: [stay('far', { price: 60, position: away(-40) })],
        dinners,
        bars: [bar('bar', { price: 15 })],
      };
      const plan = best(city, { rideFare: { amount: 10, estimated: false }, unspentWeight: 3 });

      // With the 40 of the rides the dear one makes exactly 200. The cheap one, a little better, would leave 40.
      expect(plan?.stops[0]?.place.id).toBe('dear');
      expect(plan?.total).toBe(200);
    });
  });

  it('Given amounts that are not exact in floating point, When they make the budget, Then they are within it', () => {
    const city = (price: number): Partial<EveningOffer> => ({
      stays: [stay('stay', { price })],
      dinners: [dinner('dinner', { price: 35.1 })],
      bars: [bar('bar', { price: 19.85 })],
    });

    expect(best(city(90.1))?.total).toBe(200);
    expect(best(city(90.11))).toBeNull();
  });

  it('Given an evening to beat, When the best one is not better, Then there is none', () => {
    const pools = buildPools(offer(), request());

    expect(bestEvening(pools, TERMS, 220)).toBeNull();
    expect(bestEvening(pools, TERMS, 219)?.score).toBe(220);
  });

  it.each([
    ['nowhere to sleep', { stays: [] }],
    ['nowhere to have dinner', { dinners: [] }],
    ['nothing to do afterwards', { bars: [] }],
  ])('Given a city with %s, When all the parts are asked for, Then there is no evening', (_, city) => {
    expect(best(city)).toBeNull();
  });

  it('Given a big city, When the best evening is looked for, Then most of the others are never tried', () => {
    // There are 1.6 billion of them: trying them all takes minutes, and the test would run out of time.
    const plan = best(madeUpCity(1, [200, 200]));

    expect(plan?.total).toBeGreaterThan(180);
    expect(plan?.total).toBeLessThanOrEqual(200);
  });

  // The search skips the evenings that cannot win. Here every evening is tried, alone, and none may be better.
  it.each(
    Array.from({ length: 40 }, (_, seed) => seed).flatMap(seed =>
      [12000, 20000, 60000].map(budget => [seed, budget] as const),
    ),
  )('Given made-up city %i and a budget of %i cents, When the best is found, Then none is better', (seed, budget) => {
    const terms = {
      ...TERMS,
      budget,
      ...(seed % 2 === 0 ? {} : { worthSpending: 3, unspentWeight: 3, imbalanceWeight: 24 }),
    };
    const pools = buildPools(madeUpCity(seed), request());
    const scores = pools.stays.flatMap(one =>
      pools.dinners.flatMap(two =>
        pools.nightsOut.flatMap(
          three => bestEvening({ ...pools, stays: [one], dinners: [two], nightsOut: [three] }, terms)?.score ?? [],
        ),
      ),
    );

    expect(bestEvening(pools, terms)?.score ?? Number.NEGATIVE_INFINITY).toBe(Math.max(...scores));
  });
});

describe('leastCents', () => {
  function least(city: Partial<EveningOffer>): number | null {
    return leastCents(buildPools(offer(city), request()), TERMS);
  }

  it('Given places of any price, When the least is looked for, Then it is the cheapest of each', () => {
    const city = {
      stays: [stay('dear', { price: 300 }), stay('cheap', { price: 60, quality: 1 })],
      dinners: [dinner('dear', { price: 80 }), dinner('cheap', { price: 25, quality: 1 })],
      bars: [bar('dear', { price: 40 }), bar('cheap', { price: 10, quality: 1 })],
    };

    expect(least(city)).toBe(6000 + 5000 + 2000);
  });

  it('Given a cheap stay that takes two rides, When a nearer one costs less than both, Then the nearer one is it', () => {
    const [far, near] = [stay('far', { price: 60, position: away(40) }), stay('near', { price: 65 })];

    expect(least({ stays: [far] })).toBe(6000 + 920 + 11000);
    expect(least({ stays: [far, near] })).toBe(6500 + 11000);
  });

  it('Given only a concert during dinner, When the least is looked for, Then no evening can be done', () => {
    expect(least({ bars: [], events: [concert('concert', { time: span('20:30', '22:00') })] })).toBeNull();
  });
});
