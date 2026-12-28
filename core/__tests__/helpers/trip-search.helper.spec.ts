import { describe, expect, it } from 'vitest';
import { isDone, seenIn } from '../../src/helpers/repeats.helper.ts';
import { layTrip } from '../../src/helpers/trip-draw.helper.ts';
import { problemFor } from '../../src/helpers/trip-problem.helper.ts';
import { bestTrip, cheapestTrip } from '../../src/helpers/trip-search.helper.ts';
import type { DayPart } from '../../src/models/day-part.model.ts';
import type { Stay } from '../../src/models/place.model.ts';
import type { RideFare } from '../../src/models/ride-fare.model.ts';
import type { DayChoice, DayChoices } from '../../src/models/trip-choices.model.ts';
import type { TripDraft } from '../../src/models/trip-draft.model.ts';
import type { DayOffer, TripOffer } from '../../src/models/trip-offer.model.ts';
import type { TripProblem } from '../../src/models/trip-problem.model.ts';
import type { TripRequest } from '../../src/models/trip-request.model.ts';
import { away, bar, concert, dinner, span, stay } from '../fixtures/evening.fixture.ts';
import { madeUpTrip } from '../fixtures/made-up-trip.fixture.ts';
import { ALL_PARTS, breakfast, dayOffer, lunch, tripOffer, tripRequest, visit } from '../fixtures/trip.fixture.ts';

const DATES = ['2026-10-10', '2026-10-11', '2026-10-12', '2026-10-13'];

/** So many days with these parts, and the same places on each. The last one is only to leave, when they sleep there. */
function problemOf(
  days: number,
  parts: readonly DayPart[],
  city: Partial<DayOffer>,
  { asked = {}, offer = {} }: { readonly asked?: Partial<TripRequest>; readonly offer?: Partial<TripOffer> } = {},
): TripProblem {
  const isLeaving = (index: number): boolean => asked.stay === true && index === days - 1;

  return problemFor(
    tripOffer({ days: DATES.map(date => dayOffer(date, city)), ...offer }),
    tripRequest({
      budget: 1000,
      days: DATES.slice(0, days).map((date, index) => ({
        date,
        ...span('9:00', '26:00'),
        parts: isLeaving(index) ? [] : parts,
      })),
      ...asked,
    }),
  );
}

/** What there is on each day. */
function placesOf(trip: TripDraft | null): string[][] | null {
  return trip && trip.days.map(({ stops }) => stops.map(({ choice }) => choice.place.id));
}

describe('bestTrip', () => {
  it('Given a whole day and its night, When the budget is what they cost, Then everything is there', () => {
    const visits = [visit('museum', { open: [span('9:00', '13:00')] }), visit('garden', { position: away(10) })];
    const trip = bestTrip(problemOf(2, ALL_PARTS, { visits }, { asked: { budget: 290, stay: true } }));

    expect(trip?.stay?.stay.id).toBe('stay');
    expect(placesOf(trip)).toEqual([['breakfast', 'museum', 'lunch', 'garden', 'dinner', 'bar'], []]);
    expect(trip?.cents).toBe(29000);
  });

  it('Given a budget that is too small, When not even the cheapest trip fits, Then there is none', () => {
    const lunches = [lunch('dear', { price: 40 }), lunch('cheap', { price: 10, quality: 10 })];
    const placesWith = (budget: number): string[][] | null =>
      placesOf(bestTrip(problemOf(1, ['morning', 'lunch'], { lunches }, { asked: { budget } })));

    expect(placesWith(19.99)).toBeNull();
    // Nobody goes without lunch to see a museum.
    expect(placesWith(20)).toEqual([['cheap']]);
    expect(placesWith(40)).toEqual([['museum', 'cheap']]);
    expect(placesWith(100)).toEqual([['museum', 'dear']]);
  });

  it.each([
    ['nowhere to sleep', { stays: [] }],
    ['only beds that are too dear', { stays: [stay('dear', { price: 1001 })] }],
  ])('Given a city with %s, When they need a night, Then there is no trip', (_, offer) => {
    expect(bestTrip(problemOf(2, ['dinner'], {}, { asked: { stay: true }, offer }))).toBeNull();
  });

  it('Given a stay that is good and one that is near, When the trip is found, Then the ways count too', () => {
    const stays = [stay('good', { position: away(-29) }), stay('near', { quality: 70 })];
    const bedFor = (parts: readonly DayPart[]): string | undefined =>
      bestTrip(problemOf(2, parts, {}, { asked: { stay: true }, offer: { stays } }))?.stay?.stay.id;

    // The way is 2.2 km, twice: seven points each time, against ten for the better bed.
    expect(bedFor(['dinner'])).toBe('near');
    expect(bestTrip(problemOf(2, [], {}, { asked: { stay: true }, offer: { stays } }))?.stay?.stay.id).toBe('good');
  });

  it('Given three days, When there is enough to choose from, Then nobody goes back to a place', () => {
    const many = <Place>(make: (id: string) => Place): Place[] => ['a', 'b', 'c', 'd'].map(make);
    const trip = bestTrip(
      problemOf(3, ['morning', 'lunch', 'evening'], {
        visits: many(id => visit(`v-${id}`, { position: away(3 * (id.charCodeAt(0) - 97)) })),
        lunches: many(id => lunch(`l-${id}`)),
        bars: many(id => bar(`b-${id}`)),
      }),
    );
    const places = placesOf(trip)?.flat() ?? [];

    expect(places).toHaveLength(9);
    expect(new Set(places).size).toBe(9);
  });

  it('Given a village with one of everything, When they stay for three days, Then only the meals come back', () => {
    const city = { visits: [visit('church')], lunches: [lunch('inn')], bars: [bar('pub')] };
    const [first, ...others] = placesOf(bestTrip(problemOf(3, ['morning', 'lunch', 'evening'], city))) ?? [];

    // Everybody has to eat: a second evening at the same pub is not worth as much.
    expect([first, ...others].flat().filter(id => id === 'church')).toHaveLength(1);
    expect([first, ...others].flat().filter(id => id === 'inn')).toHaveLength(3);
    expect([first, ...others].flat().filter(id => id === 'pub')).toHaveLength(1);
  });

  it('Given a village with two inns, When they stay for four days, Then they go to each twice', () => {
    const lunches = [lunch('good', { quality: 100 }), lunch('poor', { quality: 0 })];
    const places = placesOf(bestTrip(problemOf(4, ['lunch'], { lunches })))?.flat();

    expect(places?.sort()).toEqual(['good', 'good', 'poor', 'poor']);
  });

  it('Given little money, When a cheap place would do for every day, Then they go there once, or it is not enough', () => {
    const lunches = [10, 15, 20].map(price => lunch(`at-${String(price)}`, { price }));
    const placesWith = (budget: number): string[] | undefined =>
      placesOf(bestTrip(problemOf(3, ['lunch'], { lunches }, { asked: { budget } })))
        ?.flat()
        .sort();

    expect(placesWith(90)).toEqual(['at-10', 'at-15', 'at-20']);
    // Three times at the cheapest would cost 60.
    expect(placesWith(89.99)).toBeUndefined();
  });

  it('Given three inns and a famous restaurant, When they stay for four days, Then money does not force them there', () => {
    const lunches = [10, 15, 20, 90].map(price => lunch(`at-${String(price)}`, { price }));
    const placesWith = (budget: number): string[] | undefined =>
      placesOf(bestTrip(problemOf(4, ['lunch'], { lunches }, { asked: { budget } })))
        ?.flat()
        .sort();

    expect(placesWith(110)).toEqual(['at-10', 'at-10', 'at-15', 'at-20']);
    expect(placesWith(109.99)).toBeUndefined();
  });

  it('Given a concert on two evenings, When they are there on both, Then they go once', () => {
    const events = [concert('concert', { quality: 100 })];

    expect(placesOf(bestTrip(problemOf(2, ['evening'], { events, bars: [bar('bar', { quality: 5 })] })))).toEqual(
      expect.arrayContaining([['bar']]),
    );
  });

  it('Given money for one good dinner, When there are two days, Then it goes where it does the most', () => {
    const [cheap, dear] = [dinner('cheap', { price: 10, quality: 30 }), dinner('dear', { price: 40, quality: 90 })];
    const days = [
      dayOffer(DATES[0] ?? '', { dinners: [cheap, dear] }),
      // On the second day the dear place is not that much better.
      dayOffer(DATES[1] ?? '', { dinners: [{ ...cheap, quality: 70 }, dear] }),
    ];
    const problem = problemOf(2, ['dinner'], {}, { asked: { budget: 100 }, offer: { days } });

    expect(placesOf(bestTrip(problem))).toEqual([['dear'], ['cheap']]);
  });

  it('Given more money than the trip is worth, When it is found, Then the rest is left', () => {
    const dinners = [
      dinner('usual', { price: 30, quality: 85 }),
      dinner('cheap', { price: 20, quality: 80 }),
      dinner('dear', { price: 300, quality: 90 }),
    ];
    const placesWith = (asked: Partial<TripRequest>): string[][] | null =>
      placesOf(bestTrip(problemOf(1, ['dinner'], { dinners }, { asked: { budget: 5000, ...asked } })));

    expect(placesWith({})).toEqual([['usual']]);
    expect(placesWith({ people: 1, budget: 25 })).toEqual([['cheap']]);
  });

  describe('Given little money, and nothing free to do', () => {
    // Each takes all of it, and a part of the day can take 60 in a hundred: it loses 160 points for 50 and its quality.
    const visits = [visit('villa', { quality: 40 }), visit('museum', { quality: 60 }), visit('tower', { quality: 50 })];
    const placesWith = (budget: number): string[][] | null =>
      placesOf(bestTrip(problemOf(1, ['morning', 'afternoon'], { visits }, { asked: { budget } })));

    it('When a visit fits, Then they go to the best one', () => {
      expect(placesWith(20)).toEqual([['museum']]);
    });

    it('When no visit fits, Then there is no trip', () => {
      expect(placesWith(19.99)).toBeNull();
    });
  });

  it('Given a city with nothing for them, When a trip is looked for, Then there is none', () => {
    expect(bestTrip(problemOf(1, ['morning', 'lunch'], { visits: [], lunches: [] }))).toBeNull();
  });

  it.each<[string, Record<string, readonly [number, number]>, number]>([
    // Two great ones, a fair one and two poor ones cost the same 100: they are worth 282 points, and five fair ones 300.
    ['not much worse', { poor: [10, 45], fair: [20, 60], great: [30, 66] }, 100],
    // Two great ones, a fair one and two poor ones cost 69: they are worth 280 points, and five fair ones 350. A cent has
    // to be worth far more than usual before the great ones are given up.
    ['far worse', { poor: [5, 10], fair: [15, 70], great: [22, 95] }, 75],
  ])('Given poor dinners that are %s, When five fair ones take all the money, Then all are fair', (...given) => {
    const [, kinds, budget] = given;
    const days = [...DATES, '2026-10-14'].map((date, index) =>
      dayOffer(date, {
        dinners: Object.entries(kinds).map(([kind, [price, quality]]) =>
          dinner(`${kind}-${String(index)}`, { price, quality }),
        ),
      }),
    );
    const asked = {
      people: 1,
      budget,
      days: days.map(({ date }) => ({ date, ...span('18:00', '26:00'), parts: ['dinner'] as const })),
    };
    const trip = bestTrip(problemOf(5, ['dinner'], {}, { asked, offer: { days } }));

    expect(placesOf(trip)?.flat()).toEqual(['fair-0', 'fair-1', 'fair-2', 'fair-3', 'fair-4']);
  });

  it('Given a last day with a lunch far from their bed, When it is over, Then nobody pays to go back to it', () => {
    const days = DATES.slice(0, 2).map((date, index) => ({
      date,
      ...span('9:00', '26:00'),
      parts: index === 0 ? [] : (['lunch'] as const),
    }));
    const lunches = [lunch('inn', { position: away(40) })];
    const costWith = (budget: number): number | undefined =>
      bestTrip(problemOf(2, [], { lunches }, { asked: { stay: true, budget, days } }))?.cents;

    // A night, a lunch and one ride.
    expect(costWith(134.6)).toBe(13460);
    expect(costWith(134.59)).toBeUndefined();
  });

  it('Given two days without a night, When nothing is open on one, Then the other is as full as it can be', () => {
    const days = [dayOffer(DATES[0] ?? ''), dayOffer(DATES[1] ?? '', { visits: [], lunches: [] })];

    expect(placesOf(bestTrip(problemOf(2, ['morning', 'lunch'], {}, { offer: { days } })))).toEqual([
      ['museum', 'lunch'],
      [],
    ]);
  });

  it('Given a better stay or a better dinner, When only one of the two fits, Then it is the one worth more', () => {
    const stays = [stay('good', { price: 70, quality: 90 }), stay('plain', { price: 30, quality: 60 })];
    const dinners = [dinner('great', { price: 39, quality: 95 }), dinner('fair', { price: 25, quality: 80 })];
    const asked = { stay: true, people: 1, budget: 100 };
    const trip = bestTrip(problemOf(2, ['dinner'], { dinners }, { asked, offer: { stays } }));

    // The stay is thirty points better for 40, and the dinner fifteen for 14. When money is worth more, the stay is
    // the first to go: a search that looks only at that ends up with the plain stay and the great dinner.
    expect(trip?.stay?.stay.id).toBe('good');
    expect(placesOf(trip)).toEqual([['fair'], []]);
  });

  // On a trip that is ready only the ten best stays are tried, and here the right one has twelve before it.
  describe('Given a dozen stays that are better, when nobody looks at the rest', () => {
    const dozen = (name: string, changes: Partial<Stay>): Stay[] =>
      Array.from({ length: 12 }, (_, index) => stay(`${name}-${String(index)}`, { ...changes, quality: 85 + index }));

    function bedAmong(better: Partial<Stay>, price: number, problemWith: (stays: Stay[]) => TripProblem): unknown {
      const others = [stay('right', { price, quality: 80 }), stay('cheapest', { price: price - 5, quality: 5 })];

      return bestTrip(problemWith([...dozen('better', { price, ...better }), ...others]))?.stay?.stay.id;
    }

    it('When they are far from dinner, Then it is the one nearby', () => {
      // The way is 3 km, twice: more than eleven points each time, against sixteen for the best of them.
      expect(
        bedAmong({ position: away(40) }, 90, stays =>
          problemOf(2, ['dinner'], {}, { asked: { stay: true }, offer: { stays } }),
        ),
      ).toBe('right');
    });

    it('When a ride to them costs a lot, Then it is the one within walking distance', () => {
      const rideFare = { ...(tripOffer().rideFare as RideFare), amount: 30 };

      // Four rides for two are 240: a stay that costs 180 takes 420 with them, and it can take 411 of the 480 that are
      // worth spending.
      expect(
        bedAmong({ position: away(31), price: 90 }, 140, stays =>
          problemOf(3, ['dinner'], {}, { asked: { stay: true, budget: 600 }, offer: { rideFare, stays } }),
        ),
      ).toBe('right');
    });

    it('When they take too much of the money, Then it is the one on the level of the rest', () => {
      // Of 500, a night with a whole day can take 275: 25 more are 70 points.
      expect(
        bedAmong({ price: 300 }, 250, stays =>
          problemOf(2, ALL_PARTS, {}, { asked: { stay: true, budget: 500 }, offer: { stays } }),
        ),
      ).toBe('right');
    });

    it('When they leave too little for dinner, Then it is the one that leaves enough', () => {
      const dinners = [dinner('good', { price: 39, quality: 95 }), dinner('poor', { price: 20, quality: 20 })];
      const asked = { stay: true, people: 1, budget: 100 };
      // These would leave enough, and are too far.
      const far = dozen('far', { price: 55, position: away(40) });

      expect(
        bedAmong({ price: 70 }, 55, stays =>
          problemOf(2, ['dinner'], { dinners }, { asked, offer: { stays: [...far, ...stays] } }),
        ),
      ).toBe('right');
    });
  });

  it('Given somebody who would rather spend, When a dearer place is a little worse, Then they go there', () => {
    const dinners = [
      dinner('usual', { price: 30, quality: 90 }),
      dinner('other', { price: 30, quality: 20 }),
      dinner('dear', { price: 80, quality: 70 }),
    ];
    const placeWith = (spendMore: boolean): string | undefined =>
      placesOf(bestTrip(problemOf(1, ['dinner'], { dinners }, { asked: { budget: 180, spendMore } })))?.[0]?.[0];

    // Dinner usually costs 60 there. Up to 90 it is worth spending: 60 is a third of 60 away from nine tenths of it,
    // 11 points. Up to 180, it is 102 away: 57 points.
    expect(placeWith(false)).toBe('usual');
    expect(placeWith(true)).toBe('dear');
  });

  it('Given a dinner and a drink that are dear only together, When it is found, Then a cheaper night wins', () => {
    const night = { events: [concert('concert', { price: 24 })], bars: [bar('bar', { price: 24, quality: 80 })] };
    const trip = bestTrip(problemOf(1, ['dinner', 'evening'], night, { asked: { budget: 170 } }));

    // Each takes 48 of the 170, and the evening can take 78.8. Together they would take 17 more.
    expect(placesOf(trip)).toEqual([['dinner', 'concert']]);
  });

  /** All the days that can be made of some places, whether there is time for them or not. */
  function allDays({ parts }: DayChoices): DayChoice[][] {
    return parts.reduce<DayChoice[][]>(
      (days, { choices, part }) =>
        days.flatMap(stops => [
          stops,
          ...choices.flatMap(choice => [
            [...stops, choice],
            ...(part === 'evening'
              ? choices.filter(({ place }) => place.type !== choice.place.type).map(other => [...stops, choice, other])
              : []),
          ]),
        ]),
      [[]],
    );
  }

  /** The best score there is, when every trip is tried. A trip with nothing in it is no trip. */
  function bestOfAll(problem: TripProblem): number {
    const trips = problem.choices.days.reduce<DayChoice[][][]>(
      (all, day) =>
        all.flatMap(trip =>
          allDays(day)
            .filter(stops => stops.every(choice => !isDone(choice, seenIn(trip.flat()))))
            .map(stops => [...trip, stops]),
        ),
      [[]],
    );
    const stays = problem.choices.nights > 0 ? problem.choices.stays : [null];
    const scores = stays
      .flatMap(bed => trips.filter(stops => bed !== null || stops.flat().length > 0).map(stops => ({ bed, stops })))
      .flatMap(({ bed, stops }) => layTrip(problem, bed, stops) ?? [])
      .filter(({ cents }) => cents <= problem.terms.budget)
      .map(({ score }) => score);

    return Math.max(...scores);
  }

  // The search does not try every trip. In small cities all of them can be tried, and none may be much better.
  it.each(
    [
      { days: 1, parts: 3, places: [1, 3] as const },
      { days: 2, parts: 2, places: [1, 2] as const },
    ].flatMap(size => Array.from({ length: 30 }, (_, seed) => ({ ...size, seed }))),
  )('Given made-up trip $seed of $days days, When the best is found, Then no other is much better', given => {
    const { seed, ...size } = given;
    const { offer, request } = madeUpTrip(seed, size);
    const problem = problemFor(offer, request);
    const found = bestTrip(problem);
    const best = bestOfAll(problem);

    if (found === null) {
      // Nothing fits, or only a trip without a meal that there could be.
      expect(best).toBeLessThan(0);
    } else {
      expect(found.score).toBeLessThan(best + 1e-6);
      expect(found.score).toBeGreaterThan(best - 5);
    }
  });
});

describe('cheapestTrip', () => {
  it('Given places of any price, When the least is looked for, Then it has the meals and nothing else', () => {
    const city = {
      breakfasts: [breakfast('hotel', { price: 9 }), breakfast('kiosk', { price: 2, quality: 1 })],
      lunches: [lunch('trattoria', { price: 30 }), lunch('piadina', { price: 8, quality: 1 })],
      visits: [visit('museum')],
    };
    const stays = [
      stay('hotel', { price: 60 }),
      stay('suite', { price: 120 }),
      stay('hostel', { price: 40, quality: 1 }),
    ];
    const trip = cheapestTrip(
      problemOf(2, ['breakfast', 'morning', 'lunch'], city, { asked: { stay: true, budget: 5 }, offer: { stays } }),
    );

    // It does not matter that it is far beyond the budget: that is how somebody knows what it takes.
    expect(placesOf(trip)).toEqual([['kiosk', 'piadina'], []]);
    expect(trip?.stay?.stay.id).toBe('hostel');
    expect(trip?.cents).toBe(4000 + 400 + 1600);
  });

  it.each([
    // There and back, for two: 9.20.
    ['less', 69.1, 'near'],
    ['more', 69.3, 'far'],
  ])('Given a stay that takes two rides, When a nearer one costs %s than both, Then the bill decides', (...given) => {
    const [, price, expected] = given;
    const stays = [
      stay('far', { price: 60, position: away(40) }),
      stay('near', { price }),
      stay('as-far', { price: 60.5, position: away(-40) }),
    ];
    const trip = cheapestTrip(problemOf(2, ['dinner'], {}, { asked: { stay: true }, offer: { stays } }));

    expect(trip?.stay?.stay.id).toBe(expected);
  });

  it('Given something free to see, When the least is looked for, Then it is there', () => {
    const visits = [visit('garden', { price: 0 })];

    expect(placesOf(cheapestTrip(problemOf(1, ['morning', 'lunch'], { visits })))).toEqual([['garden', 'lunch']]);
  });

  it('Given only things to do, When the least is looked for, Then it is the cheapest that is open', () => {
    const visits = [visit('museum'), visit('closed', { price: 1, open: [] }), visit('villa', { price: 8 })];
    const trip = cheapestTrip(problemOf(2, ['morning', 'afternoon'], { visits }));

    expect(placesOf(trip)).toEqual([['villa'], []]);
    expect(cheapestTrip(problemOf(1, ['morning'], { visits: visits.slice(1, 2) }))).toBeNull();
  });

  it('Given nowhere to sleep, When they need a night, Then there is none', () => {
    expect(cheapestTrip(problemOf(2, ['dinner'], {}, { asked: { stay: true }, offer: { stays: [] } }))).toBeNull();
    expect(cheapestTrip(problemOf(2, ['dinner'], {}, { offer: { stays: [] } }))).not.toBeNull();
  });
});
