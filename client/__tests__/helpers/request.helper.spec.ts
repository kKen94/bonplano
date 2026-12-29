import { type EveningRequest, eveningOffer } from 'core';
import { daysOf, lacksBeds, toEveningRequest, toTripRequest } from '@/helpers/request.helper';
import type { Question } from '@/models/question.model';
import { BEERS, EVERYTHING, MARKET, ONLY_PLACES, QUARTET, TRATTORIA } from '../fixtures/city.fixture';
import { question } from '../fixtures/question.fixture';

describe('the days of a question', () => {
  it('Given an evening or a day, When they are counted, Then there is one, whatever the nights in the form', () => {
    expect(daysOf(question({ nights: 5 }))).toEqual(['2027-01-16']);
    expect(daysOf(question({ length: 'day', nights: 5 }))).toEqual(['2027-01-16']);
  });

  it('Given two nights, When the days are counted, Then there are three', () => {
    expect(daysOf(question({ length: 'trip', nights: 2 }))).toEqual(['2027-01-16', '2027-01-17', '2027-01-18']);
  });
});

describe('an evening, for the calculations', () => {
  const NOT_ON_SATURDAY = { text: 'Su-Fr 18:00-24:00', url: 'https://hours.example/page', date: '2026-12-20' };

  function evening(changes: Partial<Question> = {}, files = EVERYTHING): EveningRequest {
    const asked = question(changes);

    return toEveningRequest(asked, files, eveningOffer(files, asked.date));
  }

  it('Given the form as it opens, When it is asked, Then it starts with dinner at the time of the city', () => {
    expect(evening()).toEqual({
      budget: 200,
      people: 2,
      stayKinds: ['home', 'hotel', 'guesthouse'],
      dinnerKinds: [],
      eventCategories: [],
      barCategories: [],
      without: [],
      spendMore: false,
      start: 1200,
      parts: ['stay', 'dinner', 'night-out'],
    });
  });

  it('Given the tastes of somebody, When they are asked, Then each goes to what it is about', () => {
    const asked = evening({
      stayKinds: ['hotel'],
      dinnerKinds: ['pizza'],
      events: ['jazz'],
      bars: ['beer'],
      without: ['trattoria'],
      luxury: true,
    });

    expect(asked).toMatchObject({
      stayKinds: ['hotel'],
      dinnerKinds: ['pizza'],
      eventCategories: ['jazz'],
      barCategories: ['beer'],
      without: ['trattoria'],
      spendMore: true,
    });
  });

  it.each([
    ['a time for dinner', { dinnerAt: 1260 }, 1260],
    ['no dinner', { sections: ['fun'] as const, dinnerAt: 1260 }, 1140],
    ['somebody who asks at half past eight', { since: 1245 }, 1245],
    ['somebody who asks in the morning', { since: 615 }, 1200],
  ])('Given %s, When it is asked, Then the evening starts at the right time', (_, changes, start) => {
    expect(evening(changes).start).toBe(start);
  });

  it.each([
    ['no beds', ONLY_PLACES, ['dinner', 'night-out']],
    ['a bar, and no events', { ...ONLY_PLACES, places: [BEERS] }, ['dinner', 'night-out']],
    ['an event, and no bars', { ...ONLY_PLACES, places: [TRATTORIA], events: [QUARTET] }, ['dinner', 'night-out']],
    ['nothing after dinner', { ...ONLY_PLACES, places: [TRATTORIA] }, ['dinner']],
    ['an event of the day after', { ...ONLY_PLACES, places: [TRATTORIA], events: [MARKET] }, ['dinner']],
    [
      'a bar whose hours nobody knows',
      { ...ONLY_PLACES, places: [{ ...BEERS, hours: null }] },
      ['dinner', 'night-out'],
    ],
    ['a bar that is closed that day', { ...ONLY_PLACES, places: [{ ...BEERS, hours: NOT_ON_SATURDAY }] }, ['dinner']],
  ])('Given a city with %s, When an evening is asked, Then nobody looks for what is not there', (_, files, parts) => {
    expect(evening({}, files).parts).toEqual(parts);
  });
});

describe('the bed that the app does not know', () => {
  it.each([
    ['a city without beds', {}, ONLY_PLACES, true],
    ['a city with beds', {}, EVERYTHING, false],
    ['somebody who goes home', { sections: ['eat', 'fun'] as const }, ONLY_PLACES, false],
    ['a day', { length: 'day' as const }, ONLY_PLACES, false],
  ])('Given %s, When it is asked, Then whether the bed is missing is known', (_, changes, files, expected) => {
    expect(lacksBeds(question(changes), files)).toBe(expected);
  });
});

describe('a day, for the calculations', () => {
  const day = question({ length: 'day', parts: ['breakfast', 'morning', 'lunch'], visits: ['park'], dinnerAt: 1230 });

  it('Given some parts of a day, When they are asked, Then there are those alone, and no bed', () => {
    expect(toTripRequest(day, EVERYTHING)).toMatchObject({
      stay: false,
      dinnerAt: 1230,
      lunchKinds: [],
      visitCategories: ['park'],
      days: [{ date: '2027-01-16', from: 0, to: 1560, parts: ['breakfast', 'morning', 'lunch'] }],
    });
  });

  it('Given somebody who asks at eleven, When it is asked for today, Then breakfast is over and the rest is not', () => {
    expect(toTripRequest({ ...day, since: 660 }, EVERYTHING).days).toEqual([
      { date: '2027-01-16', from: 660, to: 1560, parts: ['morning', 'lunch'] },
    ]);
  });
});

describe('a trip, for the calculations', () => {
  it('Given two nights, When somebody comes and leaves in the afternoon, Then only the day between is whole', () => {
    const { days, stay } = toTripRequest(question({ length: 'trip', nights: 2 }), EVERYTHING);

    expect(stay).toBe(true);
    expect(days).toEqual([
      { date: '2027-01-16', from: 870, to: 1560, parts: ['afternoon', 'dinner', 'evening'] },
      {
        date: '2027-01-17',
        from: 0,
        to: 1560,
        parts: ['breakfast', 'morning', 'lunch', 'afternoon', 'dinner', 'evening'],
      },
      // They have to be done before dinner.
      { date: '2027-01-18', from: 0, to: 1140, parts: ['breakfast', 'morning', 'lunch'] },
    ]);
  });

  it('Given one night, When somebody comes in the evening and leaves in the morning, Then there is little time', () => {
    const { days } = toTripRequest(
      question({ length: 'trip', nights: 1, arrive: 'evening', leave: 'morning' }),
      EVERYTHING,
    );

    expect(days).toEqual([
      { date: '2027-01-16', from: 1140, to: 1560, parts: ['dinner', 'evening'] },
      { date: '2027-01-17', from: 0, to: 750, parts: ['breakfast'] },
    ]);
  });

  it('Given one night, When somebody comes in the morning and leaves in the evening, Then dinner is in both days', () => {
    const { days } = toTripRequest(
      question({ length: 'trip', nights: 1, arrive: 'morning', leave: 'evening' }),
      EVERYTHING,
    );

    expect(days).toEqual([
      { date: '2027-01-16', from: 570, to: 1560, parts: ['morning', 'lunch', 'afternoon', 'dinner', 'evening'] },
      {
        date: '2027-01-17',
        from: 0,
        to: 1380,
        parts: ['breakfast', 'morning', 'lunch', 'afternoon', 'dinner'],
      },
    ]);
  });

  it('Given a city without beds, When a trip is asked, Then the days are there, and nobody looks for a bed', () => {
    const { days, stay } = toTripRequest(question({ length: 'trip', nights: 2 }), ONLY_PLACES);

    expect(stay).toBe(false);
    expect(days).toHaveLength(3);
  });

  it('Given only something to do, When a trip is asked, Then there are no meals and no bed', () => {
    const { days, stay } = toTripRequest(question({ length: 'trip', nights: 1, sections: ['fun'] }), EVERYTHING);

    expect(stay).toBe(false);
    expect(days.map(({ parts }) => parts)).toEqual([['afternoon', 'evening'], ['morning']]);
  });

  it('Given somebody who arrives in the afternoon, When they ask at five, Then the day starts then', () => {
    const [first] = toTripRequest(question({ length: 'trip', since: 1035 }), EVERYTHING).days;

    expect(first).toMatchObject({ from: 1035, parts: ['dinner', 'evening'] });
  });
});
