import { findByName, findCities, toFindable, toFindableCities } from '@/helpers/find-by-name.helper';
import { WORLD } from '../fixtures/city.fixture';

const PLACES = toFindable(
  ['Trattoria Sigma', 'Osteria del Sole', 'Caffè Omega', 'Bar Sole', 'Osteria Sotto', 'Bar Sole'].map(
    (name, index) => ({
      id: index,
      name,
    }),
  ),
);

const namesOf = (typed: string): string[] => findByName(PLACES, typed).map(({ name }) => name);

describe('looking for something by its name', () => {
  it.each([
    ['sigma', ['Trattoria Sigma']],
    ['CAFFE', ['Caffè Omega']],
    ['oste s', ['Osteria del Sole', 'Osteria Sotto']],
    ['sole osteria', ['Osteria del Sole']],
    ['osteriadel', ['Osteria del Sole']],
    ['teria', []],
    ['nothing', []],
  ])('Given "%s", When it is typed, Then what is found is: %j', (typed, expected) => {
    expect(namesOf(typed)).toEqual(expected);
  });

  it('Given a word that begins some names and is inside others, When it is typed, Then the first ones come first', () => {
    const items = toFindable([{ name: 'Al Bar' }, { name: 'Bar Beta' }, { name: 'Bar Alfa' }]);

    expect(findByName(items, 'bar').map(({ name }) => name)).toEqual(['Bar Alfa', 'Bar Beta', 'Al Bar']);
  });

  it('Given two places with the same name, When it is typed, Then there are both', () => {
    expect(findByName(PLACES, 'bar').map(({ id }) => id)).toEqual([3, 5]);
  });

  it.each(['', '  ', '-'])('Given "%s", When nothing is typed yet, Then nothing is found', typed => {
    expect(namesOf(typed)).toEqual([]);
  });
});

describe('looking for a city', () => {
  const cities = toFindableCities(WORLD);
  const idsOf = (typed: string): string[] => findCities(cities, typed).map(({ id }) => id);

  it.each([
    ['lisbo', ['n2']],
    ['Lisbona', ['n2']],
    ['laquila', ['n3']],
    ['aquila', ['n3']],
    ['sam', ['n1', 'n4']],
  ])('Given "%s", When it is typed, Then what is found is: %j', (typed, expected) => {
    expect(idsOf(typed)).toEqual(expected);
  });

  it('Given fewer than three letters, When they are typed, Then only a name that is whole is found', () => {
    expect(idsOf('sa')).toEqual([]);
    expect(idsOf('y')).toEqual(['n6']);
  });
});
