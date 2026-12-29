import { describe, expect, it } from 'vitest';
import { citiesQuery, readBorders, readCities } from '../../src/helpers/world-rows.helper.ts';
import { borderRow, townRow, worldTable } from '../fixtures/world.fixture.ts';

describe('citiesQuery', () => {
  it('Given a country with two borders, When its cities are asked, Then they are the ones inside both, and their number', () => {
    expect(citiesQuery(['3600000001', '3600000002'])).toBe(
      '[out:csv(::type,::id,::lat,::lon,place,population,name,"name:en","name:it",::count;false)]' +
        '[timeout:170][maxsize:67108864];area(id:3600000001,3600000002)->.country;' +
        '(node(area.country)[place=city];node(area.country)[place=town];);out;out count;',
    );
  });
});

describe('readBorders', () => {
  it('Given a country with more than one border, When they are read, Then it has them all', () => {
    const borders = readBorders(worldTable(borderRow('10', 'RE'), borderRow('11', 'PT'), borderRow('12', 'RE')));

    expect([...borders]).toEqual([
      ['RE', ['10', '12']],
      ['PT', ['11']],
    ]);
  });
});

describe('readCities', () => {
  it('Given a city and a town, When they are read, Then each has the names that the map knows', () => {
    const cities = readCities(
      worldTable(
        ['node', '1', '38.7', '-9.1', 'city', '545796', 'Lisboa', 'Lisbon', 'Lisbona', ''],
        ['node', '2', '39.6', '-8.4', 'town', '', 'Tomar', '', '', ''],
      ),
    );

    expect(cities).toEqual([
      {
        id: 'n1',
        position: { latitude: 38.7, longitude: -9.1 },
        isCity: true,
        name: 'Lisboa',
        names: { en: 'Lisbon', it: 'Lisbona' },
        people: 545_796,
      },
      {
        id: 'n2',
        position: { latitude: 39.6, longitude: -8.4 },
        isCity: false,
        name: 'Tomar',
        names: {},
        people: null,
      },
    ]);
  });

  it('Given a town without a name, When it is read, Then it is not there: nobody could look for it', () => {
    expect(readCities(worldTable(townRow('1', ''), townRow('2', 'Tomar'))).map(({ id }) => id)).toEqual(['n2']);
  });

  it('Given values with a comma, When a town is read, Then it is without the quotes that the map puts around them', () => {
    expect(readCities(worldTable(townRow('1', '"Offa, the ""old"" one"', '"12,500"')))).toMatchObject([
      { name: 'Offa, the "old" one', people: 12_500 },
    ]);
  });

  it.each([
    ['1,234,567', 1_234_567],
    ['12.500', 12_500],
    ['12 500', 12_500],
    ['1.5', null],
    ['about 5000', null],
    ['12500 (2021)', null],
  ])('Given "%s" people, When a town is read, Then they are %s', (population, expected) => {
    expect(readCities(worldTable(townRow('1', 'A town', population)))[0]?.people).toBe(expected);
  });
});
