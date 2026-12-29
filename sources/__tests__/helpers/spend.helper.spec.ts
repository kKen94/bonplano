import type { Purpose } from 'core';
import { describe, expect, it } from 'vitest';
import { peersFor } from '../../src/helpers/evidence.helper.ts';
import { priceOf, saidPrice } from '../../src/helpers/spend.helper.ts';
import type { CityFacts } from '../../src/models/city-facts.model.ts';
import type { NotedPlace } from '../../src/models/evidence.model.ts';
import type { RecommendedPeer } from '../../src/models/peer.model.ts';
import { evidence, facts, noted, recommended, restaurantsAt, spend, TODAY } from '../fixtures/city.fixture.ts';

describe('saidPrice', () => {
  it.each([
    ['this year', 31.25, '2026-01-10'],
    // 100 then and 104 now.
    ['last year', 32.5, '2025-12-30'],
    ['when things cost much less', 40.5, '2020-06-01'],
    // The nearest year that is known is 2020.
    ['before anybody counted', 40.5, '2016-06-01'],
  ])('Given 31.25 written %s, When it is brought to today, Then it is %d', (_, expected, date) => {
    expect(saidPrice(spend(31.25, date), facts(), TODAY)).toMatchObject({ amount: expected, estimated: false, date });
  });

  it('Given a city where nobody knows how prices changed, When one is brought to today, Then it stays as it is', () => {
    const restaurantPrices = { byYear: {}, url: 'https://prices.example', date: TODAY };

    expect(saidPrice(spend(31, '2020-06-01'), facts({ restaurantPrices }), TODAY).amount).toBe(31);
  });

  it('Given a price of last year, When nobody has written yet how prices changed, Then it stays as it is', () => {
    // On the first of January a dish of 31.25 does not become one of 31.5.
    expect(saidPrice(spend(31.25), facts(), '2027-01-01').amount).toBe(31.25);
  });

  it('Given an amount that was added up, When it is read, Then it keeps how, and the page', () => {
    const of = 'a first 14, a main 20';

    expect(saidPrice({ ...spend(34), of }, facts(), TODAY)).toEqual({
      amount: 34,
      estimated: false,
      of,
      url: 'https://a-menu.example',
      date: TODAY,
    });
  });

  it('Given a park, When its price is read, Then it is nothing and no page has to say it', () => {
    expect(saidPrice({ amount: 0, date: TODAY }, facts(), TODAY)).toMatchObject({ amount: 0, of: null, url: null });
  });
});

describe('priceOf', () => {
  /** The price of the first of some places, among all of them. */
  function priceOfFirst(
    kind: Purpose,
    places: readonly NotedPlace[],
    city: Partial<CityFacts> = {},
  ): ReturnType<typeof priceOf> {
    const peers = peersFor(kind, evidence(places), facts(), TODAY);

    return priceOf(kind, peers[0] as RecommendedPeer, peers, { facts: facts(city), today: TODAY });
  }

  it('Given a page that says what one spends, When the price is asked, Then it is that', () => {
    const place = noted(1, { restaurant: recommended({ spend: spend(27) }) });

    expect(priceOfFirst('restaurant', [place, ...restaurantsAt(40, 40, 40, 40, 40)])).toMatchObject({
      amount: 27,
      estimated: false,
    });
  });

  it('Given nobody who says it, When the price is asked, Then it is a guess: the one in the middle of the others', () => {
    const places = [noted(1, { restaurant: recommended() }), ...restaurantsAt(20, 30, 36, 50, 90)];

    expect(priceOfFirst('restaurant', places)).toEqual({
      amount: 36,
      estimated: true,
      of: null,
      url: null,
      date: null,
    });
  });

  it('Given a menu that costs half as much as the others, When the price is guessed, Then it is lower', () => {
    const menu = (amount: number): { prices: { item: string; amount: number; url: string; date: string }[] } => {
      return { prices: [{ item: 'tagliatelle', ...spend(amount) }] };
    };
    const others = restaurantsAt(20, 30, 36, 50, 90).map(place => {
      return { ...place, evidence: { restaurant: { voices: [], ...place.evidence.restaurant, ...menu(12) } } };
    });

    expect(priceOfFirst('restaurant', [noted(1, { restaurant: recommended(menu(12)) }), ...others])?.amount).toBe(36);
    // One dish alone counts for half of what it says: 36 divided by the square root of two.
    expect(priceOfFirst('restaurant', [noted(1, { restaurant: recommended(menu(6)) }), ...others])?.amount).toBe(25.5);
  });

  it('Given four others that say it, When the price is asked, Then nobody can guess it', () => {
    const places = [noted(1, { restaurant: recommended() }), ...restaurantsAt(20, 30, 36, 50)];

    expect(priceOfFirst('restaurant', places)).toBeNull();
  });

  it.each([
    ['nobody says it', [], 26],
    ['four say it', [60, 60, 60, 60], 26],
    ['five say it', [60, 60, 60, 60, 60], 60],
  ])('Given what one spends in other cities, When in this one %s, Then the guess is right', (_, amounts, expected) => {
    // 25 last year is 26 today.
    const usualSpends = { restaurant: spend(25, '2025-06-01') };
    const places = [noted(1, { restaurant: recommended() }), ...restaurantsAt(...amounts)];

    expect(priceOfFirst('restaurant', places, { usualSpends })).toMatchObject({ amount: expected, estimated: true });
  });

  it('Given what one spends in other cities for a pizza, When it is about a restaurant, Then nobody can guess it', () => {
    const places = [noted(1, { restaurant: recommended() })];

    expect(priceOfFirst('restaurant', places, { usualSpends: { pizza: spend(15) } })).toBeNull();
  });

  it('Given a museum, When its price is guessed, Then the parks have no say in it', () => {
    const sights = [8, 8, 10, 12, 12].map((amount, index) => {
      return noted(10 + index, { visit: { voices: [], categories: ['museum'], spend: spend(amount) } });
    });
    const parks = [0, 0, 0, 0, 0, 0, 0].map((amount, index) => {
      return noted(20 + index, { visit: { voices: [], categories: ['park'], spend: spend(amount) } });
    });
    const museum = noted(1, { visit: recommended({ categories: ['museum', 'history'] }) });

    expect(priceOfFirst('visit', [museum, ...sights, ...parks])?.amount).toBe(10);
  });
});
