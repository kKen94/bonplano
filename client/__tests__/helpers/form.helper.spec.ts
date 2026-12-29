import { HAS_ALL } from '@/constants/cities';
import { FIRST_DRAFT } from '@/constants/question';
import {
  asksForBed,
  dinnerTimes,
  partsAsked,
  tasteGroups,
  timeValue,
  toggledButOne,
  toggledSection,
} from '@/helpers/form.helper';
import i18n from '@/i18n';
import { CITY } from '../fixtures/city.fixture';

describe('the parts of the day that somebody asks for', () => {
  it.each([
    ['an evening', {}, ['dinner', 'evening']],
    ['an evening without dinner', { sections: ['fun'] as const }, ['evening']],
    ['an evening with dinner alone', { sections: ['eat'] as const }, ['dinner']],
    ['a morning', { length: 'day' as const, parts: ['breakfast', 'morning'] as const }, ['breakfast', 'morning']],
    [
      'a trip with nothing to eat',
      { length: 'trip' as const, sections: ['sleep', 'fun'] as const },
      ['morning', 'afternoon', 'evening'],
    ],
  ])('Given %s, When they are worked out, Then they are the right ones', (_, changes, expected) => {
    expect(partsAsked({ ...FIRST_DRAFT, ...changes })).toEqual(expected);
  });
});

describe('the bed that somebody asks for', () => {
  it.each([
    ['an evening', {}, true],
    ['a trip', { length: 'trip' as const }, true],
    ['an evening, and then home', { sections: ['eat', 'fun'] as const }, false],
    ['a day', { length: 'day' as const }, false],
  ])('Given %s, When it is asked for, Then whether they need a bed is known', (_, changes, expected) => {
    expect(asksForBed({ ...FIRST_DRAFT, ...changes })).toBe(expected);
  });
});

describe('the tastes worth asking about', () => {
  it.each([
    ['an evening', {}, ['events', 'bars']],
    ['a morning', { length: 'day' as const, parts: ['morning'] as const }, ['events', 'visits']],
    ['an afternoon', { length: 'day' as const, parts: ['afternoon'] as const }, ['events', 'visits']],
    ['a trip', { length: 'trip' as const }, ['events', 'bars', 'visits']],
    ['a dinner', { sections: ['eat'] as const }, []],
  ])('Given %s, When they are listed, Then nobody is asked for what they will not do', (_, changes, expected) => {
    expect(tasteGroups({ ...FIRST_DRAFT, ...changes }, HAS_ALL, i18n.t).map(({ key }) => key)).toEqual(expected);
  });

  it('Given a city whose events nobody publishes, When they are listed, Then nobody is asked for those', () => {
    const groups = tasteGroups({ ...FIRST_DRAFT, length: 'trip' }, { ...HAS_ALL, events: false }, i18n.t);

    expect(groups.map(({ key }) => key)).toEqual(['bars', 'visits']);
  });

  it('Given a trip, When they are listed, Then every one of them has its words', () => {
    const groups = tasteGroups({ ...FIRST_DRAFT, length: 'trip' }, HAS_ALL, i18n.t);

    expect(groups.map(({ title, options }) => [title, options.length, options[0]?.label])).toEqual([
      ['Events', 13, 'Pop, rock and indie concerts'],
      ['For a drink', 3, 'Aperitivo and wine'],
      ['Things to see', 6, 'Museums'],
    ]);
  });
});

describe('what to do, turned on and off', () => {
  it.each([
    ['one of three', ['eat', 'sleep', 'fun'], 'fun', true, ['eat', 'sleep']],
    ['the last one that is on', ['fun'], 'fun', true, ['fun']],
    ['one that is off', ['fun'], 'eat', true, ['eat', 'fun']],
    ['the last but the bed', ['eat', 'sleep'], 'eat', true, ['sleep']],
    // A bed alone is nothing there: something else stays on, and the bed is still wanted elsewhere.
    ['the last but the bed, where there are none', ['eat', 'sleep'], 'eat', false, ['eat', 'sleep']],
    ['one of two, where there are no beds', ['eat', 'sleep', 'fun'], 'eat', false, ['sleep', 'fun']],
  ] as const)(
    'Given %s, When it is touched, Then something is always asked for',
    (_, before, touched, stays, after) => {
      expect(toggledSection(before, touched, { ...HAS_ALL, stays })).toEqual(after);
    },
  );
});

describe('the time for dinner', () => {
  it('Given a city that has dinner from seven to nine, When the times are listed, Then they go on until ten', () => {
    expect(dinnerTimes(CITY)).toEqual([1140, 1170, 1200, 1230, 1260, 1290, 1320]);
  });

  it('Given a time, or none, When the form writes it, Then no time is an empty text', () => {
    expect([timeValue(1230), timeValue(null)]).toEqual(['20:30', '']);
  });
});

describe('turning things on and off', () => {
  const ORDER = ['eat', 'sleep', 'fun'];

  it('Given some that are on, When another is touched, Then they are in the order of the form', () => {
    expect(toggledButOne(['fun'], 'eat', ORDER)).toEqual(['eat', 'fun']);
    expect(toggledButOne(['eat', 'fun'], 'eat', ORDER)).toEqual(['fun']);
  });

  it('Given only one that is on, When it is touched, Then it stays: nobody asks for nothing', () => {
    expect(toggledButOne(['eat'], 'eat', ORDER)).toEqual(['eat']);
  });
});
