import { describe, expect, it } from 'vitest';
import { proposeEvenings } from '../../src/helpers/propose-evenings.helper.ts';
import {
  smallestBudget,
  suggestBiggerBudget,
  suggestEarlierDinner,
} from '../../src/helpers/suggest-evenings.helper.ts';
import type { EveningOffer } from '../../src/models/evening-offer.model.ts';
import type { EveningPlan } from '../../src/models/evening-plan.model.ts';
import type { EveningRequest } from '../../src/models/evening-request.model.ts';
import type { BiggerBudget, EarlierDinner } from '../../src/models/suggestion.model.ts';
import { at, away, bar, concert, dinner, offer, request, span, stay } from '../fixtures/evening.fixture.ts';

function firstOf(city: EveningOffer, asked: EveningRequest): EveningPlan | null {
  return proposeEvenings(city, asked).next().value ?? null;
}

describe('suggestBiggerBudget', () => {
  function suggest(city: Partial<EveningOffer>, budget: number): BiggerBudget<EveningPlan> | null {
    const [there, asked] = [offer(city), request({ budget })];

    return suggestBiggerBudget(there, asked, firstOf(there, asked));
  }

  // The only stay costs 130: with the cheap dinner it takes 72 in a hundred of the money. With the dear one the evening
  // costs 240, and it takes 54.
  const DEAR_STAY = {
    stays: [stay('stay', { price: 130 })],
    dinners: [dinner('cheap', { price: 5 }), dinner('dear', { price: 35 })],
  };

  it('Given an evening out of balance, When a fifth more balances it, Then that budget is suggested', () => {
    const suggestion = suggest(DEAR_STAY, 200);

    expect(suggestion?.budget).toBe(240);
    expect(suggestion?.plan.balanced).toBe(true);
    expect(suggestion?.plan.stops.map(({ place }) => place.id)).toEqual(['dear', 'bar']);
  });

  it.each([
    ['takes 30 in a hundred more', 185, 240],
    ['takes more than that', 184, null],
  ])('Given a balanced evening that %s, When it is looked for, Then it is suggested or not', (_, budget, expected) => {
    expect(suggest(DEAR_STAY, budget)?.budget ?? null).toBe(expected);
  });

  it('Given an evening that is already balanced, When a better one costs a little more, Then nobody is told', () => {
    expect(suggest({ dinners: [dinner('dinner'), dinner('better', { quality: 95, price: 40 })] }, 200)).toBeNull();
  });

  it('Given a balanced evening for the same money, When the best one is not balanced, Then no more is needed', () => {
    // The good dinner makes 180, 110 of them for the stay. The other makes 200, and wins only when there is more to
    // spend: it is no reason to spend more.
    const dinners = [dinner('good', { price: 15, quality: 90 }), dinner('other', { price: 25, quality: 51 })];

    expect(suggest({ stays: [stay('stay', { price: 110 })], dinners }, 200)).toBeNull();
  });

  it('Given a budget that nothing fits, When a little more is enough, Then the suggestion is what it costs', () => {
    expect(suggest({ bars: [bar('bar', { price: 20.4 })] }, 190)).toMatchObject({
      budget: 201,
      plan: { total: 200.8 },
    });
  });

  it('Given a city with nothing after dinner, When a little more balances dinner and bed, Then it is suggested', () => {
    // The bed takes 93 in a hundred with the cheap dinner. With the dear one it takes 65: it can go up to 66.
    expect(suggest({ ...DEAR_STAY, bars: [] }, 160)).toMatchObject({ budget: 200, plan: { balanced: true } });
  });

  it('Given an evening that more money does not balance, When it is looked for, Then there is no suggestion', () => {
    expect(suggest({ stays: [stay('stay', { price: 190 })] }, 300)).toBeNull();
  });
});

describe('suggestEarlierDinner', () => {
  // A dinner at eight ends at half past nine, and the concert starts at nine: dinner has to be at half past seven.
  const AT_NINE = concert('concert', { time: span('21:00', '22:30') });

  function suggest(
    city: Partial<EveningOffer>,
    changes: Partial<EveningRequest> = {},
  ): EarlierDinner<EveningPlan> | null {
    const [there, asked] = [offer(city), request(changes)];
    const best = firstOf(there, asked);

    return best && suggestEarlierDinner(there, asked, best);
  }

  it('Given a concert during dinner, When half an hour is enough to catch it, Then dinner is moved by that', () => {
    const suggestion = suggest({ events: [AT_NINE] });

    expect(suggestion?.event).toBe(AT_NINE);
    expect(suggestion?.start).toBe(at('19:30'));
    expect(suggestion?.plan.stops.map(({ place, from }) => [place.id, from])).toEqual([
      ['dinner', at('19:30')],
      ['concert', at('21:00')],
    ]);
  });

  it.each([
    ['21:15', '19:45'],
    ['20:45', '19:15'],
    ['20:30', '19:00'],
    ['20:29', null],
  ])('Given a concert at %s, When an hour is the most to move dinner by, Then dinner is at: %s', (from, start) => {
    const events = [concert('concert', { time: span(from, '22:00') })];

    expect(suggest({ events })?.start ?? null).toBe(start && at(start));
  });

  it('Given cheap places that close early, When dinner is moved, Then the money left counts as it did before', () => {
    // At eight the only dinner costs 70, and an evening 200. A budget of 300 leaves 70 too much, a third of a point each. Before, with
    // the cheap ones too, it could seem that an evening usually costs less, and that nothing is left.
    const early = ['a', 'b', 'c'].map(id => dinner(id, { price: 5, quality: 0, open: [span('18:00', '21:15')] }));
    const city = { dinners: [dinner('dinner'), ...early], bars: [bar('bar', { open: [span('17:00', '23:00')] })] };

    expect(suggest({ ...city, events: [{ ...AT_NINE, quality: 50 }] }, { budget: 300 })?.plan.score).toBeCloseTo(
      230 - 70 / 3,
      10,
    );
    expect(
      suggest({ ...city, events: [{ ...AT_NINE, quality: 0 }] }, { budget: 300, eventCategories: ['concert'] }),
    ).toBeNull();
  });

  it('Given a city that has dinner late, When dinner would be before that, Then there is no suggestion', () => {
    expect(suggest({ events: [AT_NINE], earliestDinner: at('19:30') })).not.toBeNull();
    expect(suggest({ events: [AT_NINE], earliestDinner: at('19:31') })).toBeNull();
  });

  it.each([
    ['is better than half of the others', 50, [], true],
    ['is worse than half of the others', 49, [], false],
    ['is worse than half of the others, and is what somebody likes', 49, ['concert'], true],
    ['is better than half of the others, and is not what somebody likes', 90, ['theatre'], false],
  ])('Given a concert that %s, When dinner could be earlier, Then it is worth saying or not', (...given) => {
    const [, quality, eventCategories, expected] = given;
    const events = [{ ...AT_NINE, quality }];

    expect(suggest({ events }, { eventCategories }) !== null).toBe(expected);
  });

  it.each([
    ['ten points', 31, true],
    ['more than ten points', 30, false],
  ])(
    'Given a concert that takes the evening down by %s, When it is weighed, Then it is worth it or not',
    (...given) => {
      const [, quality, expected] = given;
      const suggestion = suggest({ events: [{ ...AT_NINE, quality }] }, { eventCategories: ['concert'] });

      // The evening with the bar is worth 220. With the concert it is 80, 80, the quality of the concert and 20.
      expect(suggestion !== null).toBe(expected);
    },
  );

  it('Given two concerts, When dinner can catch either, Then the better evening is suggested', () => {
    // The best concert is twenty minutes away: it is ten points better, and the walk takes fifteen.
    const events = [
      { ...AT_NINE, id: 'best', quality: 90, position: away(20) },
      { ...AT_NINE, id: 'near', quality: 80 },
    ];

    expect(suggest({ events })?.event.id).toBe('near');
    expect(suggest({ events: events.toReversed() })?.event.id).toBe('near');
  });

  it('Given a city without bars, When a better concert starts too soon, Then it is suggested too', () => {
    const events = [concert('late', { quality: 10 }), { ...AT_NINE, quality: 90 }];

    expect(suggest({ bars: [], events })?.event.id).toBe('concert');
  });

  it('Given an evening that ends with dinner, When an earlier one catches a concert, Then it is suggested', () => {
    expect(suggest({ bars: [], events: [AT_NINE] })).toMatchObject({ event: { id: 'concert' }, start: at('19:30') });
  });

  it('Given a concert that already fits, When an earlier dinner is looked for, Then there is no need', () => {
    expect(suggest({ events: [concert('concert', { quality: 90 })] })).toBeNull();
  });

  it('Given a concert too dear at eight, When an earlier dinner is cheaper, Then it is suggested', () => {
    const dinners = [dinner('dinner', { price: 35 }), dinner('early', { price: 25, open: [span('18:00', '21:15')] })];
    const events = [concert('concert', { quality: 90, price: 30, time: span('21:45', '23:00') })];

    // Together with the stay, the concert leaves 50 for dinner, and that place closes too early for a dinner at eight.
    expect(suggest({ dinners, events })).toMatchObject({ start: at('19:45'), plan: { total: 200 } });
  });

  it('Given an evening without a dinner, When there is a concert before it, Then there is no dinner to move', () => {
    const events = [concert('concert', { time: span('19:30', '21:00') })];

    expect(suggest({ events }, { parts: ['stay', 'night-out'] })).toBeNull();
  });
});

describe('smallestBudget', () => {
  it('Given a budget that is too small, When the least is asked for, Then it is a whole amount that is enough', () => {
    const city = offer({ stays: [stay('near', { price: 90.4 }), stay('far', { price: 90, position: away(40) })] });
    const least = smallestBudget(city, request({ budget: 100 }));

    expect(least).toBe(201);
    expect(firstOf(city, request({ budget: 201 }))).not.toBeNull();
    expect(firstOf(city, request({ budget: 200 }))).toBeNull();
  });

  it('Given a city with nothing after dinner, When the least is asked for, Then it is the one of dinner and bed', () => {
    expect(smallestBudget(offer({ bars: [] }), request({ budget: 100 }))).toBe(160);
  });

  it('Given a city where nothing is open, When the least is asked for, Then no budget is enough', () => {
    expect(smallestBudget(offer({ dinners: [dinner('dinner', { open: [] })] }), request())).toBeNull();
  });
});
