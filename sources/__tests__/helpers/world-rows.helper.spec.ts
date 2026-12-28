import { describe, expect, it } from 'vitest';
import { citiesQuery, isWholeTable, readBorders, readCities } from '../../src/helpers/world-rows.helper.ts';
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

describe('isWholeTable', () => {
  const whole = worldTable(townRow('1', 'Tomar'), townRow('2', 'Horta'));

  it.each([
    ['a whole table', whole, true],
    ['a country without cities', worldTable(), true],
    ['a table that stopped before the end', Buffer.from(whole.toString('utf8').split('count')[0] ?? ''), false],
    ['a table without a town', Buffer.from(whole.toString('utf8').replace(/^node.*\n/, '')), false],
    // As when it runs out of time.
    ['nothing', Buffer.from(''), false],
    ['a page', Buffer.from('<html>We are busy.</html>'), false],
  ])('Given %s, When it is checked, Then the answer is right', (_, answer, expected) => {
    expect(isWholeTable(answer)).toBe(expected);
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
