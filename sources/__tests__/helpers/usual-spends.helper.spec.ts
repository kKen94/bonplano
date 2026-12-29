import { describe, expect, it } from 'vitest';
import { usualSpends } from '../../src/helpers/usual-spends.helper.ts';
import type { ReadyCity } from '../../src/models/ready-city.model.ts';
import { evidence, facts, noted, restaurantsAt, spend, TODAY } from '../fixtures/city.fixture.ts';

function ready(name: string, ...places: Parameters<typeof evidence>[0]): ReadyCity {
  return { facts: facts({ name }), evidence: evidence(places) };
}

describe('usualSpends', () => {
  it('Given two cities, When it is asked what one usually spends there, Then it is the one in the middle of all', () => {
    const cities = [ready('Bologna', ...restaurantsAt(20, 30, 90)), ready('Modena', ...restaurantsAt(26, 40))];

    expect(usualSpends(cities, TODAY)).toEqual({
      restaurant: { amount: 30, of: 'the usual one in Bologna, Modena', date: TODAY },
    });
  });

  it('Given prices of some years ago, When it is asked, Then they are brought to today', () => {
    const places = [1, 2, 3, 4, 5].map(id => noted(id, { pizza: { voices: [], spend: spend(12, '2020-05-01') } }));

    // 80 then and 104 now: 15.6, to the nearest half.
    expect(usualSpends([ready('Bologna', ...places)], TODAY)).toMatchObject({ pizza: { amount: 15.5 } });
  });

  it('Given sights, When it is asked, Then nobody guesses a ticket from the ones of another city', () => {
    const places = [1, 2, 3, 4, 5].map(id => noted(id, { visit: { voices: [], spend: spend(0) } }));

    expect(usualSpends([ready('Bologna', ...places)], TODAY)).toEqual({});
  });

  it.each([
    ['four places', [ready('Bologna', ...restaurantsAt(20, 30, 40, 50))]],
    ['no city', []],
  ])('Given %s, When it is asked, Then it is not known', (_, cities) => {
    expect(usualSpends(cities, TODAY)).toEqual({});
  });
});
