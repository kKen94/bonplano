import { withoutTastes } from '@/helpers/tastes.helper';
import { EVERYTHING, ONLY_PLACES } from '../fixtures/city.fixture';
import { question } from '../fixtures/question.fixture';

describe('dropping the tastes', () => {
  it('Given a question without tastes, When they are dropped, Then there was nothing to drop', () => {
    expect(withoutTastes(question(), EVERYTHING)).toBeNull();
    expect(withoutTastes(question({ dinnerAt: 1230 }), EVERYTHING)).toBeNull();
  });

  it.each([
    ['a kind of dinner', { dinnerKinds: ['pizza'] as const }],
    ['a kind of event', { events: ['jazz'] }],
    ['a kind of bar', { bars: ['beer'] }],
    ['a kind of museum', { visits: ['park'] }],
    ['a kind of bed', { stayKinds: ['hotel'] as const }],
  ])('Given %s, When the tastes are dropped, Then anything will do, at any time', (_, changes) => {
    expect(withoutTastes(question({ ...changes, dinnerAt: 1230 }), EVERYTHING)).toEqual(question());
  });

  it('Given a room in the home of somebody else, When the tastes are dropped, Then it still will do', () => {
    expect(withoutTastes(question({ stayKinds: ['room'] }), EVERYTHING)?.stayKinds).toEqual([
      'home',
      'hotel',
      'guesthouse',
      'room',
    ]);
  });

  it('Given somebody who sleeps at home, When only the kind of bed is picked, Then there is nothing to drop', () => {
    expect(withoutTastes(question({ stayKinds: ['hotel'], sections: ['eat', 'fun'] }), EVERYTHING)).toBeNull();
  });

  it('Given a city without beds, When only the kind of bed is picked, Then dropping it would change nothing', () => {
    expect(withoutTastes(question({ stayKinds: ['hotel'] }), ONLY_PLACES)).toBeNull();
  });
});
