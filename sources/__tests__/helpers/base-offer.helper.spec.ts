import { describe, expect, it } from 'vitest';
import { eveningUseOf, offerOf } from '../../src/helpers/base-offer.helper.ts';
import { CENTER, facts, TODAY } from '../fixtures/city.fixture.ts';
import { listedPlace } from '../fixtures/world-place.fixture.ts';

const CITY = { id: 'n1', name: 'A city' };
const CARD = {
  evening: { budget: 200, people: 3, start: 1200 },
  times: facts().times,
  usualPrices: { restaurant: 35, pizza: 17, 'street-food': 13, bar: 12 },
  usualBed: 90,
};

describe('eveningUseOf', () => {
  it.each([
    { kinds: 'restaurant', cuisine: null, use: 'restaurant' },
    { kinds: 'restaurant', cuisine: 'italian;pizza', use: 'pizza' },
    { kinds: 'fast_food', cuisine: null, use: 'street-food' },
    { kinds: 'pub', cuisine: null, use: 'bar' },
    { kinds: 'cafe', cuisine: null, use: null },
    { kinds: 'museum;castle', cuisine: null, use: null },
    { kinds: 'hotel', cuisine: null, use: null },
    { kinds: 'hotel;restaurant', cuisine: null, use: 'restaurant' },
    { kinds: '', cuisine: null, use: null },
  ])('Given a place that is "$kinds", When an evening looks for it, Then it is for $use', ({ cuisine, kinds, use }) => {
    expect(eveningUseOf(listedPlace('Uno', { kinds, cuisine }))).toBe(use);
  });
});

describe('offerOf', () => {
  it('Given a place where one eats, When the offer is made, Then it costs what such places do, and nobody praises it', () => {
    const place = listedPlace('Uno', {
      kinds: 'restaurant',
      cuisine: 'thai',
      address: 'Via Roma 7',
      site: 'https://uno.example',
      hours: '24/7',
    });

    expect(offerOf(CITY, [place], CARD, TODAY).places).toEqual([
      {
        id: 'n-Uno',
        name: 'Uno',
        address: 'Via Roma 7',
        website: 'https://uno.example',
        position: CENTER,
        hours: { text: '24/7', url: '', date: TODAY },
        foundClosed: null,
        uses: [
          expect.objectContaining({
            type: 'meal',
            kind: 'restaurant',
            cuisine: 'thai',
            dinner: { amount: 35, estimated: true, of: null, url: null, date: null },
            reasons: expect.objectContaining({ recommendedBy: [], gemReports: 0 }) as unknown,
          }),
        ],
      },
    ]);
  });

  it('Given a bar and a pizzeria of which nothing is known, When the offer is made, Then it says what each is', () => {
    const { places } = offerOf(
      CITY,
      [
        listedPlace('Bar'),
        listedPlace('Pizza', { kinds: 'restaurant', cuisine: 'pizza' }),
        listedPlace('Museo', { kinds: 'museum' }),
      ],
      CARD,
      TODAY,
    );

    expect(places.map(({ hours, uses: [use] }) => [hours, use?.type])).toEqual([
      [null, 'bar'],
      [null, 'meal'],
    ]);
    expect(places[1]?.uses[0]).toMatchObject({ kind: 'pizza', dinner: { amount: 17 } });
  });

  it('Given a fast food that does not say what it cooks, When the offer is made, Then its kind is what it cooks', () => {
    const { places } = offerOf(CITY, [listedPlace('Uno', { kinds: 'fast_food' })], CARD, TODAY);

    expect(places[0]?.uses[0]).toMatchObject({ kind: 'street-food', cuisine: 'street-food' });
  });

  it.each([
    { kinds: 'hotel', kind: 'hotel' },
    { kinds: 'motel', kind: 'hotel' },
    { kinds: 'hostel', kind: 'guesthouse' },
    { kinds: 'guest_house', kind: 'guesthouse' },
    { kinds: 'apartment', kind: 'home' },
    { kinds: 'hotel;castle', kind: 'hotel' },
  ])('Given a place that is "$kinds", When the offer is made, Then one sleeps there, in a $kind', ({ kind, kinds }) => {
    const { places, stays } = offerOf(CITY, [listedPlace('Uno', { kinds })], CARD, TODAY);

    expect(places).toEqual([]);
    expect(stays).toEqual([expect.objectContaining({ id: 'n-Uno', kind, sleeps: 3, price: 90, position: CENTER })]);
  });
});
