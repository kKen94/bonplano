import { describe, expect, it, vi } from 'vitest';
import { askSurroundings, surroundingsQuery } from '../../src/helpers/surroundings.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { areaRow, restaurantRow, surroundingsTable } from '../fixtures/surroundings.fixture.ts';
import { worldTable } from '../fixtures/world.fixture.ts';

function ask(answer: Buffer): ReturnType<typeof askSurroundings> {
  return askSurroundings({ readData: vi.fn<Reader['readData']>().mockResolvedValue(answer) }, 'n1', 20);
}

describe('surroundingsQuery', () => {
  it('Given a city, When the map is asked about it, Then one question has where it is, its areas and its tables', () => {
    expect(surroundingsQuery('n69300015', 20)).toBe(
      '[out:csv(::type,::id,::lat,::lon,"ISO3166-2",admin_level,name,"name:en",timezone,default_language,' +
        'opening_hours,::count;false)][timeout:60][maxsize:67108864];' +
        'node(69300015)->.city;.city is_in->.around;' +
        '(node.city;area.around[admin_level~"^[2-7]$"];area.around[timezone];' +
        'nwr(around.city:20000)[amenity=restaurant][opening_hours];);out;out count;',
    );
  });
});

describe('askSurroundings', () => {
  it('Given what the map answers, When it is read, Then the areas are there from the smallest, and the hours', async () => {
    const answer = surroundingsTable(
      areaRow('2', ['', 'Italia', 'Italy', 'Europe/Rome', 'it']),
      areaRow('6', ['IT-BZ', 'Bolzano - Bozen', 'South Tyrol', '', 'de']),
      areaRow('4', ['IT-32', 'Trentino-Alto Adige', '', '', '']),
      areaRow('', ['', '', '', 'Europe/Rome', '']),
      restaurantRow('"Tu-Su 12:00-14:30, 19:00-22:30"'),
      restaurantRow('Mo off', '8'),
    );

    await expect(ask(answer)).resolves.toEqual({
      position: { latitude: 45, longitude: 9 },
      areas: [
        // What is not a part of the state is there to say something of its own.
        { code: null, level: null, names: [], timeZone: 'Europe/Rome', language: null },
        { code: 'IT-BZ', level: 6, names: ['Bolzano - Bozen', 'South Tyrol'], timeZone: null, language: 'de' },
        { code: 'IT-32', level: 4, names: ['Trentino-Alto Adige'], timeZone: null, language: null },
        { code: null, level: 2, names: ['Italia', 'Italy'], timeZone: 'Europe/Rome', language: 'it' },
      ],
      hours: ['Tu-Su 12:00-14:30, 19:00-22:30', 'Mo off'],
    });
  });

  it('Given a city that is not on the map any more, When it is asked about, Then it is an error', async () => {
    await expect(ask(worldTable(restaurantRow('Mo off')))).rejects.toThrow('n1 is not on the map any more.');
  });
});
