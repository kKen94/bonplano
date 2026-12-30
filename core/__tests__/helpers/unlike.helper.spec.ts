import { describe, expect, it } from 'vitest';
import { buildPools, withoutNightOut } from '../../src/helpers/evening-pools.helper.ts';
import { proposeEvenings } from '../../src/helpers/propose-evenings.helper.ts';
import { unlike } from '../../src/helpers/unlike.helper.ts';
import type { EveningPools } from '../../src/models/evening-pools.model.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import { bar, concert, dinner, offer, request, stay } from '../fixtures/evening.fixture.ts';

const CITY = offer({
  stays: [stay('bed'), stay('other-bed', { quality: 70 })],
  dinners: [
    dinner('trattoria'),
    dinner('other-trattoria', { quality: 78 }),
    dinner('fish', { quality: 60, cuisine: 'fish' }),
    // The same cuisine in another kind of place is another dinner.
    dinner('pizzeria', { quality: 55, kind: 'pizza' }),
  ],
  bars: [bar('wine'), bar('other-wine', { quality: 55 }), bar('beer', { quality: 50, categories: ['beer'] })],
});

/** The choices left after so many evenings, as "place rank", the first one first. */
function leftAfter(evenings: number, city = CITY, changes: Partial<EveningRequest> = {}): Record<string, string[]> {
  const asked = request(changes);
  const proposed = [...proposeEvenings(city, asked)].slice(0, evenings);
  const { stays, dinners, nightsOut }: EveningPools = unlike(buildPools(city, asked), proposed);

  return {
    stays: stays.map(({ choice, rank }) => `${choice?.id ?? 'nothing'} ${String(rank)}`),
    dinners: dinners.map(({ choice, rank }) => `${choice?.id ?? 'nothing'} ${String(rank)}`),
    nightsOut: nightsOut.map(
      ({ choice: { event, bar: drink }, rank }) =>
        `${[event?.id, drink?.id].filter(Boolean).join('+')} ${String(rank)}`,
    ),
  };
}

describe('unlike', () => {
  it('Given an evening already proposed, When the choices are prepared, Then what looks like it loses 25 points', () => {
    // The first evening is the bed, the trattoria and the wine: only the bed can come back.
    expect(leftAfter(1)).toEqual({
      stays: ['other-bed 70', 'bed 55'],
      dinners: ['fish 60', 'pizzeria 55', 'other-trattoria 53'],
      nightsOut: ['beer 25', 'other-wine 5'],
    });
  });

  it('Given two evenings already proposed, When the choices are prepared, Then the points add up', () => {
    // The second one is the other bed, the fish and the beer.
    expect(leftAfter(2)).toEqual({
      stays: ['bed 55', 'other-bed 45'],
      dinners: ['pizzeria 55', 'other-trattoria 53'],
      nightsOut: ['other-wine -20'],
    });
  });

  it('Given a drink already proposed, When there is a concert, Then only what they share counts', () => {
    const city = offer({ ...CITY, events: [concert('concert', { quality: 30, price: 40 })] });

    // An event alone is another kind of night, and so is an event with a drink: they lose points only for the wine.
    expect(leftAfter(1, city)['nightsOut']).toEqual([
      'concert+beer 55',
      'concert 50',
      'concert+other-wine 35',
      'beer 25',
      'other-wine 5',
    ]);
  });

  it('Given a concert already proposed, When there is a play too, Then it loses only for being an event again', () => {
    const events = [concert('concert'), concert('play', { quality: 50, categories: ['theatre'] })];

    // An event is worth 20 points more than its quality.
    expect(leftAfter(1, offer({ ...CITY, bars: [], events }))['nightsOut']).toEqual(['play 45']);
  });

  it('Given an evening that is only a bed, When the choices are prepared, Then that bed does not come back', () => {
    expect(leftAfter(1, CITY, { parts: ['stay'] })['stays']).toEqual(['other-bed 70']);
  });

  it('Given an evening with a drink and a bed, When only beds are left, Then that bed does not come back', () => {
    const asked = request({ parts: ['stay', 'night-out'] });
    const [first] = proposeEvenings(CITY, asked);
    const { stays } = unlike(withoutNightOut(buildPools(CITY, asked)), first ? [first] : []);

    expect(stays.map(({ choice }) => choice?.id)).toEqual(['other-bed']);
  });

  it('Given parts that are left out, When the choices are prepared, Then they are still nothing', () => {
    const left = leftAfter(1, CITY, { parts: ['dinner'] });

    expect(left['stays']).toHaveLength(1);
    expect(left['nightsOut']).toHaveLength(1);
    expect(left['dinners']).toHaveLength(3);
  });
});
