import { describe, expect, it, vi } from 'vitest';
import { COUNTRIES_QUERY } from '../../src/constants/map.ts';
import { citiesQuery } from '../../src/helpers/world-rows.helper.ts';
import { askWorld, listWorld } from '../../src/helpers/world.helper.ts';
import type { MapCity } from '../../src/models/map-city.model.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { north } from '../fixtures/city.fixture.ts';
import { borderRow, townRow, worldTable } from '../fixtures/world.fixture.ts';

function town(id: string, name: string, changes: Partial<MapCity> = {}): MapCity {
  return { id, name, position: north(0), isCity: false, names: {}, people: null, ...changes };
}

describe('askWorld', () => {
  it('Given the map, When the world is asked, Then it is asked for the countries, and then for each of them', async () => {
    const answers: Readonly<Record<string, Buffer>> = {
      [COUNTRIES_QUERY]: worldTable(borderRow('10', 'PT'), borderRow('11', 'PT'), borderRow('12', 'SM')),
      [citiesQuery(['10', '11'])]: worldTable(townRow('1', 'Tomar')),
      [citiesQuery(['12'])]: worldTable(),
    };
    const readData = vi.fn<Reader['readData']>((_, { question = '' }) =>
      Promise.resolve(answers[question] ?? Buffer.from('')),
    );
    const tell = vi.fn<(text: string) => void>();
    const world = await askWorld({ readData }, tell);

    expect(readData).toHaveBeenCalledTimes(3);
    expect(world.get('PT')).toMatchObject([{ id: 'n1', name: 'Tomar' }]);
    expect(world.get('SM')).toEqual([]);
    expect(tell.mock.calls).toEqual([['PT: 1 (1 of 2)\n'], ['SM: 0 (2 of 2)\n']]);
  });
});

describe('listWorld', () => {
  it('Given a city, When it is listed, Then it has the names that are not the one it has there', () => {
    const lisbon = town('n1', 'Lisboa', { people: 545_796, names: { en: 'Lisbon', it: 'Lisbona' } });
    const tomar = town('n2', 'Tomar', { names: { en: 'Tomar' } });

    expect(listWorld(new Map([['PT', [lisbon, tomar]]]))).toEqual([
      { id: 'n1', name: 'Lisboa', names: { en: 'Lisbon', it: 'Lisbona' }, country: 'PT', people: 545_796 },
      { id: 'n2', name: 'Tomar', country: 'PT' },
    ]);
  });

  it('Given a town that is in two countries, When it is listed, Then it is of the smaller one', () => {
    const [sanJuan, boston] = [town('n1', 'San Juan'), town('n2', 'Boston')];

    expect(
      listWorld(
        new Map([
          ['US', [sanJuan, boston]],
          ['PR', [sanJuan]],
        ]),
      ),
    ).toEqual([
      { id: 'n1', name: 'San Juan', country: 'PR' },
      { id: 'n2', name: 'Boston', country: 'US' },
    ]);
  });

  it('Given two towns with one name, When they are listed, Then each says which city is near', () => {
    const cities = [
      town('n1', 'San Vito', { position: north(1) }),
      town('n2', 'SAN VITO', { position: north(99) }),
      town('n3', 'Roma', { position: north(0), isCity: true }),
      town('n4', 'Milano', { position: north(100), isCity: true }),
    ];

    expect(listWorld(new Map([['IT', cities]]))).toMatchObject([
      { id: 'n1', near: 'Roma' },
      { id: 'n2', near: 'Milano' },
      { id: 'n3', name: 'Roma' },
      { id: 'n4', name: 'Milano' },
    ]);
  });

  it('Given two places with one name and no other city, When they are listed, Then nothing tells them apart', () => {
    const cities = [town('n1', 'Vaduz', { isCity: true }), town('n2', 'Vaduz')];

    expect(listWorld(new Map([['LI', cities]]))).toEqual([
      { id: 'n1', name: 'Vaduz', country: 'LI' },
      { id: 'n2', name: 'Vaduz', country: 'LI', near: 'Vaduz' },
    ]);
  });
});
