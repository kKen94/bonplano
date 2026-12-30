import { describe, expect, it } from 'vitest';
import { proposeEvenings } from '../../src/helpers/propose-evenings.helper.ts';
import { swapPlace } from '../../src/helpers/swap-place.helper.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import { away, bar, concert, dinner, offer, request, span, stay } from '../fixtures/evening.fixture.ts';

const CITY = offer({
  // The cosy one leaves enough for a concert, but whoever changes the bed did not ask for one.
  stays: [stay('stay'), stay('cosy', { quality: 60, price: 70 }), stay('grand', { quality: 70, price: 400 })],
  dinners: [
    dinner('dinner'),
    dinner('fish', { quality: 50, cuisine: 'fish' }),
    dinner('pizzeria', { quality: 70, price: 25, kind: 'pizza' }),
  ],
  bars: [bar('bar'), bar('beer', { quality: 40 })],
  events: [
    concert('concert', { quality: 30, price: 10 }),
    concert('jazz', { quality: 10, price: 10 }),
    concert('at-dinner', { time: span('20:30', '22:00') }),
  ],
});

/** What each evening is made of, after somebody changes one place of the first one. */
function swapIn(placeId: string, changes: Partial<EveningRequest> = {}): string[] {
  const asked = request(changes);
  const [first] = proposeEvenings(CITY, asked);
  const evenings = first ? swapPlace(CITY, asked, first, placeId) : [];

  return evenings.map(({ stay: bed, stops }) => [bed?.id ?? 'home', ...stops.map(({ place }) => place.id)].join(' > '));
}

describe('swapPlace', () => {
  // The first evening for 200 is stay > dinner > bar, worth 220.
  it.each([
    ['the stay', 'stay', ['cosy > dinner > bar']],
    ['the dinner', 'dinner', ['stay > pizzeria > bar', 'stay > fish > bar']],
    [
      'the only thing to do after it',
      'bar',
      ['stay > dinner > concert', 'stay > dinner > beer', 'stay > dinner > jazz'],
    ],
  ])('Given an evening, When somebody changes %s, Then the rest stays as it is, the best first', (...given) => {
    const [, placeId, expected] = given;

    expect(swapIn(placeId)).toEqual(expected);
  });

  // With 20 more there is the concert too, and then the bar: each can change without the other.
  it.each([
    ['the concert', 'concert', ['stay > dinner > jazz > bar']],
    ['the bar after it', 'bar', ['stay > dinner > concert > beer']],
  ])('Given an evening with a concert and a drink, When somebody changes %s, Then the other stays', (...given) => {
    const [, placeId, expected] = given;

    expect(swapIn(placeId, { budget: 220 })).toEqual(expected);
  });

  it('Given a place that somebody found closed, When it is changed, Then it is not needed any more', () => {
    const asked = request();
    const [first] = proposeEvenings(CITY, asked);
    const evenings = first ? swapPlace(CITY, { ...asked, without: ['dinner'] }, first, 'dinner') : [];

    expect(evenings.map(({ stops }) => stops[0]?.place.id)).toEqual(['pizzeria', 'fish']);
  });

  it('Given a city with nothing else, When a place is changed, Then there is nothing to offer', () => {
    const [first] = proposeEvenings(offer(), request());

    expect(first && swapPlace(offer(), request(), first, 'dinner')).toEqual([]);
  });

  it('Given many places that could stand in, When one is changed, Then the best six are offered', () => {
    const dinners = [90, 10, 80, 20, 70, 30, 60, 40].map(quality => dinner(`d${String(quality)}`, { quality }));
    const city = offer({ dinners });
    const [first] = proposeEvenings(city, request());
    const evenings = first ? swapPlace(city, request(), first, 'd90') : [];

    expect(evenings.map(({ stops }) => stops[0]?.place.id)).toEqual(['d80', 'd70', 'd60', 'd40', 'd30', 'd20']);
  });

  it('Given a better place that is far, When it could stand in, Then the one that makes a better evening is first', () => {
    const dinners = [
      dinner('dinner'),
      dinner('far', { quality: 75, position: away(20) }),
      dinner('near', { quality: 65 }),
    ];
    const city = offer({ dinners });
    const [first] = proposeEvenings(city, request());
    const evenings = first ? swapPlace(city, request(), first, 'dinner') : [];

    // It is 1.5 km to go there and 1.5 from there to the bar, and only the first 1.5 are free: 15 points.
    expect(evenings.map(({ stops }) => stops[0]?.place.id)).toEqual(['near', 'far']);
  });

  it('Given an evening that ends with dinner, When a place is changed, Then it still ends there', () => {
    // The bar opens when it is too late for this dinner, and it would do for one at a pizzeria that is not chosen.
    const city = { ...CITY, bars: [], events: [] };
    const [first] = proposeEvenings(city, request());
    const swapIt = (placeId: string): string[][] =>
      (first ? swapPlace(city, request(), first, placeId) : []).map(({ stay: bed, stops }) => [
        bed?.id ?? 'home',
        ...stops.map(({ place }) => place.id),
      ]);

    expect(swapIt('dinner')).toEqual([
      ['stay', 'pizzeria'],
      ['stay', 'fish'],
    ]);
    expect(swapIt('stay')).toEqual([['cosy', 'dinner']]);
  });

  it('Given an evening at home, When its drink is changed, Then nobody goes to sleep elsewhere', () => {
    // The concert is ten points better than the beer, and loses five for the money it leaves.
    expect(swapIn('bar', { parts: ['dinner', 'night-out'], budget: 110 })).toEqual([
      'home > dinner > concert',
      'home > dinner > beer',
      'home > dinner > jazz',
    ]);
  });
});
