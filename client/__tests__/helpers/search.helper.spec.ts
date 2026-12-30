import { searchFor } from '@/helpers/search.helper';
import type { Search } from '@/models/search.model';
import {
  BEERS,
  COMEDY,
  FLAT,
  ONE_EVENING,
  ONLY_PLACES,
  PIADINA,
  ROOM,
  SUNDAY,
  TRATTORIA,
} from '../fixtures/city.fixture';
import { found } from '../fixtures/plans.fixture';
import { cityData, question } from '../fixtures/question.fixture';

const idsOf = ({ plans }: Pick<Search, 'plans'>): string[][] =>
  plans.map(({ days }) => days.flatMap(({ stops }) => stops.map(({ place }) => place.id)));

describe('looking for an evening', () => {
  it('Given a whole city, When it is looked for, Then the proposals come one at a time, up to five', () => {
    const steps = [...searchFor(question(), cityData())];

    expect(steps.map(({ plans }) => plans.length)).toEqual([1, 2, 3, 4, 5, 5]);
    expect(steps.map(({ done }) => done)).toEqual([false, false, false, false, false, true]);
  });

  it('Given one table, one bed and one concert, When it is looked for, Then that is the evening', () => {
    const search = found({}, ONE_EVENING);

    expect(idsOf(search)).toEqual([['trattoria', 'quartet']]);
    expect(search.plans[0]?.total).toBe(184);
    expect(search).toMatchObject({ done: true, least: null, bigger: null, earlier: null });
  });

  it('Given too little money, When it is looked for, Then it says how much it takes', () => {
    expect(found({ budget: 40 }, ONE_EVENING)).toEqual({
      done: true,
      plans: [],
      // The bed with its tax, the dinner and the quartet: there is nothing else to choose.
      least: 184,
      nights: 0,
      room: false,
      bigger: null,
      earlier: null,
    });
  });

  it.each([
    ['an evening', { budget: 134 }, true],
    ['an evening', { budget: 133 }, false],
    [
      'a trip that is only a bed',
      { length: 'trip' as const, nights: 1, sections: ['sleep'] as const, budget: 44 },
      true,
    ],
    [
      'a trip that is only a bed',
      { length: 'trip' as const, nights: 1, sections: ['sleep'] as const, budget: 43 },
      false,
    ],
    ['an evening, and then home', { sections: ['eat', 'fun'] as const, budget: 80 }, false],
  ])(
    'Given %s (%j), When the money is not enough, Then it says whether a room in the home of somebody else would do',
    (_, asked, expected) => {
      const { least, plans, room } = found(asked, { ...ONE_EVENING, stays: [FLAT, ROOM] });

      expect(plans).toEqual([]);
      expect(least).toBeGreaterThan(asked.budget);
      expect(room).toBe(expected);
    },
  );

  it('Given nothing at any price, When it is looked for, Then no money would be enough', () => {
    expect(found({ dinnerKinds: ['pizza'] }, ONE_EVENING)).toMatchObject({ done: true, plans: [], least: null });
  });

  it('Given a show at nine, When dinner is at eight, Then it says how much earlier they would have to eat', () => {
    const files = { ...ONE_EVENING, places: [TRATTORIA, BEERS], events: [COMEDY] };

    expect(found({ sections: ['eat', 'fun'] }, files).earlier).toEqual({
      eventId: 'comedy',
      eventAt: 1260,
      // At a table one stays an hour and a half.
      dinnerAt: 1170,
      sooner: 30,
    });
  });

  it('Given an evening out of balance, When a little more would mend it, Then it says how much, and for what', () => {
    const files = { ...ONE_EVENING, places: [TRATTORIA, PIADINA] };

    // The bed and the quartet take 124 of the 150: what is left is enough for a piadina, and with 184 there is a table.
    const { bigger, plans } = found({ budget: 150 }, files);

    expect(idsOf({ plans })).toEqual([['piadina', 'quartet']]);
    expect(bigger?.budget).toBe(184);
    expect(bigger && idsOf({ plans: [bigger.plan] })).toEqual([['trattoria', 'quartet']]);
  });
});

describe('looking where something is not known', () => {
  it('Given a city without beds nor events, When an evening is looked for, Then it is there with all the rest', () => {
    const { plans } = found({}, ONLY_PLACES);

    // It has four bars, and each evening ends in another one. When they are over, it ends with dinner.
    expect(plans.map(({ stay }) => stay)).toEqual([null, null, null, null, null]);
    expect(plans.map(({ days }) => days[0]?.missing)).toEqual([[], [], [], [], ['evening']]);
  });

  it('Given a city without beds, When more days are looked for, Then they are there', () => {
    const [first] = found({ length: 'trip', nights: 1 }, ONLY_PLACES).plans;

    expect(first?.stay).toBeNull();
    expect(first?.days.map(({ stops }) => stops.length > 0)).toEqual([true, true]);
  });

  it('Given a town with a trattoria alone, When an evening is looked for, Then what comes after dinner is free', () => {
    const { plans } = found({}, { ...ONLY_PLACES, places: [TRATTORIA] });

    expect(idsOf({ plans })).toEqual([['trattoria']]);
    expect(plans[0]?.days[0]?.missing).toEqual(['evening']);
  });

  it('Given a town with nothing after dinner, When there is too little money, Then it is for dinner alone', () => {
    const town = { ...ONLY_PLACES, places: [TRATTORIA] };

    expect(found({ budget: 40 }, town)).toMatchObject({ done: true, plans: [], least: 60 });
    expect(found({ budget: 60 }, town).plans).toHaveLength(1);
  });

  it('Given somebody who wants dinner alone, When there is nothing after it, Then nothing is missing', () => {
    const [first] = found({ sections: ['eat'] }, { ...ONLY_PLACES, places: [TRATTORIA] }).plans;

    expect(first?.days[0]?.missing).toEqual([]);
  });

  it.each([
    ['an evening', {}],
    ['a trip', { length: 'trip' as const, nights: 1 }],
  ])('Given a city without beds, When %s is only a bed, Then there is nothing at any price', (_, asked) => {
    expect(found({ ...asked, sections: ['sleep'] }, ONLY_PLACES)).toMatchObject({ done: true, plans: [], least: null });
  });
});

describe('looking for a day, or more', () => {
  it('Given a day, When it is looked for, Then every part that was asked has its place', () => {
    const [first] = found({ length: 'day', parts: ['breakfast', 'morning', 'lunch'] }).plans;

    expect(first?.days.map(({ stops }) => stops.map(({ part }) => part))).toEqual([['breakfast', 'morning', 'lunch']]);
    expect(first?.stay).toBeNull();
  });

  it('Given two days, When they are looked for, Then there is one bed for the night between them', () => {
    const { bigger, done, plans } = found({ length: 'trip', nights: 1, budget: 400 });

    expect(done).toBe(true);
    expect(plans.length).toBeGreaterThan(1);
    expect(plans.every(({ stay }) => stay !== null)).toBe(true);
    expect(plans[0]?.days.map(({ date }) => date)).toEqual(['2027-01-16', SUNDAY]);
    expect(bigger).toBeNull();
  });

  it('Given too little money for two nights, When they are looked for, Then it says how many they can have', () => {
    const files = { ...ONE_EVENING, events: [], stays: [FLAT] };

    expect(found({ length: 'trip', nights: 2, sections: ['sleep'], budget: 100 }, files)).toMatchObject({
      done: true,
      plans: [],
      // Two nights at 90 and four times the tax.
      least: 188,
      nights: 1,
    });
  });

  it('Given today, When every part that was asked is over, Then there is nothing to look for', () => {
    const asked = question({ length: 'day', parts: ['breakfast', 'morning'], since: 900 });

    expect([...searchFor(asked, cityData())]).toEqual([
      { done: true, plans: [], least: null, nights: 0, room: false, bigger: null, earlier: null },
    ]);
  });

  it('Given a city with the quartet alone, When a trip is only to sleep there, Then it is all there is', () => {
    const files = { ...ONE_EVENING, places: [] };

    const { plans } = found({ length: 'trip', nights: 1, sections: ['sleep'] }, files);

    expect(plans.map(({ stay, total }) => [stay?.id, total])).toEqual([['flat', 94]]);
  });
});
