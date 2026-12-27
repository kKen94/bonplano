import { describe, expect, it } from 'vitest';
import { proposeEvenings } from '../../src/helpers/propose-evenings.helper.ts';
import type { EveningOffer } from '../../src/models/evening-offer.model.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import { bar, dinner, offer, request, stay } from '../fixtures/evening.fixture.ts';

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
    ['somebody', false, 210],
    ['somebody who would rather spend it', true, 160],
  ])('Given %s, When an evening leaves a fifth of the budget, Then it loses points', (_, spendMore, score) => {
    const [evening] = proposeEvenings(offer(), request({ budget: 250, spendMore }));

    // Half of that fifth is beyond the tenth that nobody minds: 10 points, or 60.
    expect(evening?.score).toBeCloseTo(score, 10);
  });

  it('Given somebody who would rather spend, When a dearer evening is a little worse, Then it is the first', () => {
    const dinners = [dinner('good', { price: 20 }), dinner('dear', { price: 35, quality: 70 })];
    const [usual, spending] = [false, true].map(spendMore => propose(offer({ dinners }), { spendMore })[0]);

    // 170 of 200 leaves 15 in a hundred: 5 points, or 30 for somebody who wants to use the money.
    expect(usual).toContain('good');
    expect(spending).toContain('dear');
  });
});
