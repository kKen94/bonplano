import { describe, expect, it } from 'vitest';
import { proposeEvenings } from '../../src/helpers/propose-evenings.helper.ts';
import type { EveningOffer } from '../../src/models/evening-offer.model.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import { bar, concert, dinner, offer, request, span, stay } from '../fixtures/evening.fixture.ts';
import { madeUpCity } from '../fixtures/made-up-city.fixture.ts';

function many<Place>(length: number, make: (id: string) => Place): Place[] {
  return Array.from({ length }, (_, index) => make(String(index)));
}

/** The places of each evening, the bed first. */
function propose(city: EveningOffer, changes: Partial<EveningRequest> = {}): (string | undefined)[][] {
  return [...proposeEvenings(city, request(changes))].map(({ stay: bed, stops }) => [
    bed?.id,
    ...stops.map(({ place }) => place.id),
  ]);
}

describe('proposeEvenings', () => {
  it('Given a city with a lot to choose from, When evenings are proposed, Then they are five', () => {
    const city = offer({ dinners: many(8, id => dinner(`d${id}`)), bars: many(8, id => bar(`b${id}`)) });
    const evenings = propose(city);

    expect(evenings).toHaveLength(5);
    // The bed can be the same, and no other place comes twice.
    expect(new Set(evenings.flatMap(([, ...places]) => places)).size).toBe(10);
    expect(new Set(evenings.map(([bed]) => bed))).toEqual(new Set(['stay']));
  });

  it('Given a city with little to choose from, When its places are over, Then there are fewer', () => {
    expect(propose(offer({ dinners: many(3, id => dinner(`d${id}`)), bars: many(2, id => bar(`b${id}`)) }))).toEqual([
      ['stay', 'd0', 'b0'],
      ['stay', 'd1', 'b1'],
    ]);
  });

  it('Given a budget that is too small, When evenings are proposed, Then there is none', () => {
    expect(propose(offer(), { budget: 199 })).toEqual([]);
  });

  it('Given two trattorias and a worse fish restaurant, When there is a second evening, Then it is the fish', () => {
    const dinners = [
      dinner('trattoria'),
      dinner('other-trattoria', { quality: 78 }),
      dinner('fish', { quality: 60, cuisine: 'fish' }),
    ];
    const evenings = propose(offer({ dinners }), { parts: ['dinner'], budget: 70 });

    expect(evenings).toEqual([
      [undefined, 'trattoria'],
      [undefined, 'fish'],
      [undefined, 'other-trattoria'],
    ]);
  });

  it('Given somebody who only needs a bed, When evenings are proposed, Then no bed comes twice', () => {
    const city = offer({ stays: many(3, id => stay(`s${id}`)) });

    expect(propose(city, { parts: ['stay'], budget: 90 })).toEqual([['s0'], ['s1'], ['s2']]);
  });

  it('Given somebody who takes only the first, When it is asked for, Then the others are still to be found', () => {
    const city = offer({ dinners: many(5, id => dinner(`d${id}`)), bars: many(5, id => bar(`b${id}`)) });
    const evenings = proposeEvenings(city, request());

    expect(evenings.next().value?.score).toBe(220);
    expect([...evenings]).toHaveLength(4);
  });

  it('Given an evening that the app has suggested, When it starts from that one, Then the others are unlike it', () => {
    const city = offer({ dinners: many(3, id => dinner(`d${id}`)), bars: many(3, id => bar(`b${id}`)) });
    const [, second] = proposeEvenings(city, request());
    const evenings = [...proposeEvenings(city, request(), second)];

    expect(evenings[0]).toBe(second);
    expect(evenings).toHaveLength(3);
    expect(evenings[1]?.stops.map(({ place }) => place.id)).toEqual(['d0', 'b0']);
  });

  it.each([
    ['somebody', false, 220 - 70 / 3],
    ['somebody who would rather spend it', true, 220 - 340 * 1.5],
  ])('Given %s, When an evening leaves most of the budget, Then it loses points', (_, spendMore, score) => {
    const [evening] = proposeEvenings(offer(), request({ budget: 1000, spendMore }));

    // It costs 200, as usual there, and it is worth spending up to 300, or 600. A tenth can be left: 70 are missing, or
    // 340, and each is worth a third of a point, or one and a half.
    expect(evening?.score).toBeCloseTo(score, 10);
  });

  // With 200 the dear dinner uses the money, and wins by a third of a point. With more it has to go on winning.
  it.each([200, 250, 1000, 4000])(
    'Given a dinner that is worth its price with a small budget, When the budget is %i, Then it still is',
    budget => {
      const dinners = [dinner('good', { price: 20 }), dinner('dear', { price: 35, quality: 77 })];

      expect(propose(offer({ dinners }), { budget })[0]).toContain('dear');
    },
  );

  it.each(Array.from({ length: 40 }, (_, seed) => seed))(
    'Given made-up city %i, When the budget grows, Then the first evening never gets cheaper',
    seed => {
      const city = madeUpCity(seed);
      const totals = [120, 160, 200, 260, 340, 500, 1000, 4000].map(budget => {
        const asked = request({ budget, spendMore: seed % 2 === 1 });

        return proposeEvenings(city, asked).next().value?.total ?? 0;
      });

      expect(totals).toEqual([...totals].sort((a, b) => a - b));
    },
  );

  it.each<[string, Partial<EveningRequest>]>([
    ['somebody who sleeps there', { budget: 200 }],
    ['somebody who goes home', { budget: 110, parts: ['dinner', 'night-out'] }],
  ])('Given %s, When a good concert is free, Then it wins over a drink that is worth less', (_, asked) => {
    const city = offer({
      bars: [bar('bar', { open: [span('17:00', '23:00')] })],
      events: [concert('concert', { price: 0, quality: 90 })],
    });

    expect(propose(city, asked)[0]?.at(-1)).toBe('concert');
  });

  it('Given somebody who would rather spend, When only the beds get dearer, Then the evening stays on one level', () => {
    const city = offer({
      stays: [stay('usual', { price: 110 }), stay('dear', { price: 145, quality: 90 }), stay('palace', { price: 480 })],
      dinners: [dinner('dinner', { price: 45 })],
    });
    const [evening] = proposeEvenings(city, request({ budget: 650, spendMore: true }));

    // The palace would use the budget up, and take over three quarters of it: more than anybody spends beside that dinner.
    expect(evening?.stay?.id).toBe('dear');
    expect(evening?.balanced).toBe(true);
  });

  it('Given somebody who would rather spend, When a dearer evening is a little worse, Then it is the first', () => {
    const dinners = [dinner('good', { price: 20 }), dinner('dear', { price: 35, quality: 70 })];
    const [usual, spending] = [false, true].map(spendMore => propose(offer({ dinners }), { spendMore })[0]);

    // 170 is 10 less than nine tenths of 200: 3 points, or 15 for somebody who wants to use the money.
    expect(usual).toContain('good');
    expect(spending).toContain('dear');
  });
});
