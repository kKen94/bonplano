import { describe, expect, it } from 'vitest';
import {
  choicesIn,
  isDone,
  isSamePlace,
  lossForOneMore,
  lossForRepeats,
  seenIn,
  stillFree,
} from '../../src/helpers/repeats.helper.ts';
import type { DayChoice } from '../../src/models/trip-choices.model.ts';
import { away, bar, concert, dinner, span } from '../fixtures/evening.fixture.ts';
import { numbersFrom } from '../fixtures/made-up-city.fixture.ts';
import { breakfast, choice, draftOf, lunch, visit } from '../fixtures/trip.fixture.ts';

const EVENING = { earliest: 0, usual: 0, latest: 0 };

function trattoria(id: string): DayChoice {
  return choice('dinner', dinner(id), { styles: ['meal/trattoria'] });
}

describe('isDone', () => {
  // 0.13 km are 104 seconds on foot.
  it.each([
    ['the same museum', visit('museum'), true],
    ['another museum next to it', visit('tower', { position: away(1.7) }), true],
    ['another museum two minutes away', visit('tower', { position: away(1.8) }), false],
    ['the same concert', concert('concert'), true],
    ['another concert in the same place', concert('jazz'), false],
    ['a guided tour of the museum', concert('tour', { categories: ['guided-tour'] }), true],
    ['a guided tour of another one', concert('tour', { categories: ['guided-tour'], position: away(1.8) }), false],
    ['the same restaurant', dinner('dinner'), false],
    ['the same bar', bar('bar'), true],
    ['another bar', bar('pub'), false],
    ['a drink where they had dinner', bar('dinner'), true],
    ['the same breakfast', breakfast('breakfast'), false],
    ['a restaurant next to the museum', lunch('lunch'), false],
  ])('Given a trip that has a bit of everything, When there is %s, Then it cannot come back: %s', (_, place, done) => {
    const seen = seenIn([
      choice('morning', visit('museum')),
      choice('evening', concert('concert')),
      choice('dinner', dinner('dinner')),
      choice('evening', bar('bar')),
      choice('breakfast', breakfast('breakfast')),
    ]);

    expect(isDone(choice('morning', place), seen)).toBe(done);
  });
});

describe('seenIn', () => {
  it('Given a guided tour, When the museum it is about is looked for on another day, Then they have seen it', () => {
    const tour = concert('tour', { categories: ['talk', 'guided-tour'] });

    expect(isDone(choice('morning', visit('museum')), seenIn([choice('morning', tour)]))).toBe(true);
    expect(isDone(choice('morning', visit('museum')), seenIn([choice('evening', concert('concert'))]))).toBe(false);
  });
});

describe('stillFree', () => {
  it('Given a concert that they have seen, When another day is put together, Then the rest is still there', () => {
    const [seen, other, drink] = [concert('seen'), concert('other'), bar('bar')].map(place => choice('evening', place));
    const part = { part: 'evening', time: EVENING, needed: false } as const;
    const day = { date: '2026-10-11', ...span('9:00', '26:00') };
    const all = [seen, other, drink].filter(one => one !== undefined);

    expect(stillFree({ ...day, parts: [{ ...part, choices: all }] }, seenIn(all.slice(0, 1)))).toEqual({
      ...day,
      parts: [{ ...part, choices: all.slice(1) }],
    });
  });
});

describe('isSamePlace', () => {
  it.each([
    ['a restaurant at lunch and at dinner', lunch('place'), dinner('place'), true],
    ['a church and its tower', visit('church'), visit('tower'), true],
    ['two museums far from each other', visit('museum'), visit('other', { position: away(5) }), false],
    ['a museum and its guided tour', visit('museum'), concert('tour', { categories: ['guided-tour'] }), true],
    ['a museum and a concert in it', visit('museum'), concert('concert'), false],
    ['a museum and the bar inside it', visit('museum'), bar('bar'), false],
    ['the bar inside a museum and the museum', bar('bar'), visit('museum'), false],
  ])('Given %s, When they are compared, Then they are the same place: %s', (_, one, other, expected) => {
    expect(isSamePlace(one, other)).toBe(expected);
  });
});

describe('lossForRepeats', () => {
  const [monday, tuesday, wednesday] = ['a', 'b', 'c'].map(trattoria);

  it.each([
    ['two trattorias when one is enough', [monday, tuesday], 1, 25],
    ['three trattorias when one is enough', [monday, tuesday, wednesday], 1, 50],
    ['three trattorias in a city where they are common', [monday, tuesday, wednesday], 2.5, 12.5],
    ['fewer trattorias than there could be', [monday, tuesday], 3, 0],
    ['the same trattoria twice, where they are common', [monday, monday], 3, 1000],
    ['the same trattoria three times, when one is enough', [monday, monday, monday], 1, 1000 + 2000 + 50],
    ['two trattorias, twice each', [monday, tuesday, monday, tuesday], 4, 1000 + 1000],
  ])('Given %s, When a trip is weighed, Then it loses points', (_, choices, often, expected) => {
    const days = choices.map(one => draftOf(...(one ? [one] : [])));

    expect(lossForRepeats(days, new Map([['meal/trattoria', often]]))).toBeCloseTo(expected, 10);
  });

  it('Given a place for breakfast, When they go back for dinner, Then it is the same place all the same', () => {
    const [coffee, pizza] = [choice('breakfast', breakfast('bakery')), choice('dinner', dinner('bakery'))];

    expect(lossForRepeats([draftOf(coffee), draftOf(coffee)], new Map())).toBe(1000);
    expect(lossForRepeats([draftOf(coffee), draftOf(pizza)], new Map())).toBe(1000);
  });

  it('Given a style that the city does not count, When it comes back, Then once is enough', () => {
    expect(lossForRepeats([draftOf(trattoria('a'), trattoria('b'))], new Map())).toBe(25);
  });

  it('Given a place of two styles, When both come back, Then both count', () => {
    const [jazz, rock] = ['jazz', 'rock'].map(id =>
      choice('evening', concert(id), { styles: ['evening/concert', 'evening/hall'] }),
    );

    expect(
      lossForRepeats(
        [jazz, rock].map(one => draftOf(...(one ? [one] : []))),
        new Map(),
      ),
    ).toBe(50);
  });
});

describe('lossForOneMore', () => {
  it.each([
    ['the first', [], 0],
    ['the second, which is half too many', [trattoria('a')], 12.5],
    ['the third, which is all too many', [trattoria('a'), trattoria('b')], 25],
    ['the third, in a place where they have been', [trattoria('a'), trattoria('new')], 1025],
    ['the third, always in the same place', [trattoria('new'), trattoria('new')], 2025],
  ])('Given a city where one and a half are fine, When there is %s, Then it loses points', (_, before, expected) => {
    const often = new Map([['meal/trattoria', 1.5]]);

    expect(lossForOneMore(trattoria('new'), seenIn(before), often)).toBeCloseTo(expected, 10);
  });

  it('Given a style that is nowhere else in the city, When it comes back, Then once was enough', () => {
    expect(lossForOneMore(trattoria('new'), seenIn([]), new Map())).toBe(0);
    expect(lossForOneMore(trattoria('new'), seenIn([trattoria('a')]), new Map())).toBe(25);
  });

  it.each(Array.from({ length: 10 }, (_, seed) => seed))(
    'Given made-up trip %i, When its stops are added one at a time, Then the losses are the ones of the whole trip',
    seed => {
      const next = numbersFrom(seed);
      const styles = ['meal/fish', 'meal/pizza', 'meal/asian'];
      const often = new Map(styles.map(style => [style, 1 + 2 * next()]));
      const stops = Array.from({ length: 12 }, () => {
        const place = dinner(`place-${String(Math.floor(next() * 8))}`);

        return choice('dinner', place, { styles: styles.filter(() => next() < 0.4) });
      });
      const oneAtATime = stops.reduce(
        (sum, stop, index) => sum + lossForOneMore(stop, seenIn(stops.slice(0, index)), often),
        0,
      );

      expect(oneAtATime).toBeGreaterThan(0);
      expect(oneAtATime).toBeCloseTo(lossForRepeats([draftOf(...stops)], often), 8);
    },
  );
});

describe('choicesIn', () => {
  it('Given two days, When their stops are listed, Then they are in order', () => {
    const [first, second, third] = [trattoria('a'), trattoria('b'), trattoria('c')];

    expect(choicesIn([draftOf(first, second), draftOf(), draftOf(third)])).toEqual([first, second, third]);
  });
});
