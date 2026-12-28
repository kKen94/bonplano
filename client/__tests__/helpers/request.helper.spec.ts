import { daysOf, toEveningRequest, toTripRequest } from '@/helpers/request.helper';
import { CITY } from '../fixtures/city.fixture';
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
  it('Given the form as it opens, When it is asked, Then it starts with dinner at the time of the city', () => {
    expect(toEveningRequest(question(), CITY)).toEqual({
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
    const asked = question({
      stayKinds: ['hotel'],
      dinnerKinds: ['pizza'],
      events: ['jazz'],
      bars: ['beer'],
      without: ['trattoria'],
      luxury: true,
    });

    expect(toEveningRequest(asked, CITY)).toMatchObject({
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
    expect(toEveningRequest(question(changes), CITY).start).toBe(start);
  });
});

describe('a day, for the calculations', () => {
  const day = question({ length: 'day', parts: ['breakfast', 'morning', 'lunch'], visits: ['park'], dinnerAt: 1230 });

  it('Given some parts of a day, When they are asked, Then there are those alone, and no bed', () => {
    expect(toTripRequest(day, CITY)).toMatchObject({
      stay: false,
      dinnerAt: 1230,
      lunchKinds: [],
      visitCategories: ['park'],
      days: [{ date: '2027-01-16', from: 0, to: 1560, parts: ['breakfast', 'morning', 'lunch'] }],
    });
  });

  it('Given somebody who asks at eleven, When it is asked for today, Then breakfast is over and the rest is not', () => {
    expect(toTripRequest({ ...day, since: 660 }, CITY).days).toEqual([
      { date: '2027-01-16', from: 660, to: 1560, parts: ['morning', 'lunch'] },
    ]);
  });
});

describe('a trip, for the calculations', () => {
  it('Given two nights, When somebody comes and leaves in the afternoon, Then only the day between is whole', () => {
    const { days, stay } = toTripRequest(question({ length: 'trip', nights: 2 }), CITY);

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
    const { days } = toTripRequest(question({ length: 'trip', nights: 1, arrive: 'evening', leave: 'morning' }), CITY);

    expect(days).toEqual([
      { date: '2027-01-16', from: 1140, to: 1560, parts: ['dinner', 'evening'] },
      { date: '2027-01-17', from: 0, to: 750, parts: ['breakfast'] },
    ]);
  });

  it('Given one night, When somebody comes in the morning and leaves in the evening, Then dinner is in both days', () => {
    const { days } = toTripRequest(question({ length: 'trip', nights: 1, arrive: 'morning', leave: 'evening' }), CITY);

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

  it('Given only something to do, When a trip is asked, Then there are no meals and no bed', () => {
    const { days, stay } = toTripRequest(question({ length: 'trip', nights: 1, sections: ['fun'] }), CITY);

    expect(stay).toBe(false);
    expect(days.map(({ parts }) => parts)).toEqual([['afternoon', 'evening'], ['morning']]);
  });

  it('Given somebody who arrives in the afternoon, When they ask at five, Then the day starts then', () => {
    const [first] = toTripRequest(question({ length: 'trip', since: 1035 }), CITY).days;

    expect(first).toMatchObject({ from: 1035, parts: ['dinner', 'evening'] });
  });
});
