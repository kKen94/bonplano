import { describe, expect, it, vi } from 'vitest';
import { findBedsArea } from '../../src/helpers/beds-area.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { CENTER } from '../fixtures/city.fixture.ts';
import { bedRow, bedsPage, bedsTable, bedsTableUrl, TABLE_DATE } from '../fixtures/listing.fixture.ts';

const AREAS = [
  'spain/vc/valencia',
  'italy/toscana/florence',
  'italy/sicilia/sicily',
  'italy/trentino-alto-adige/trentino',
];

/** So many beds in the middle of the city, or a degree north of it. */
function beds(count: number, latitude = '45'): Buffer {
  return bedsTable(
    ...Array.from({ length: count }, (_, index) => bedRow({ id: index.toString(), latitude, longitude: '9' })),
  );
}

function find(names: readonly string[], table: Buffer): { area: Promise<string | null>; readData: Reader['readData'] } {
  const readData = vi.fn<Reader['readData']>().mockResolvedValue(table);
  const readPage = vi
    .fn<Reader['readPage']>()
    .mockResolvedValue(bedsPage(...AREAS.map(area => [area, TABLE_DATE] as const)));

  return { area: findBedsArea({ readData, readPage }, { center: CENTER, reachKm: 7 }, names), readData };
}

describe('findBedsArea', () => {
  it.each([
    ['its own', ['Firenze', 'Florence', 'Toscana'], 'italy/toscana/florence'],
    ['the one of its region', ['Catania', 'Sicilia', 'Sicily'], 'italy/sicilia/sicily'],
    [
      'one with the first of its names',
      ['Trento', 'Trentino – Alto Adige/Südtirol'],
      'italy/trentino-alto-adige/trentino',
    ],
  ])('Given a city, When it has a table of its beds, Then it is %s', async (_, names, expected) => {
    const { area, readData } = find(names, beds(50));

    await expect(area).resolves.toBe(expected);
    expect(readData).toHaveBeenCalledExactlyOnceWith(bedsTableUrl(expected, TABLE_DATE), expect.anything());
  });

  it.each([
    ['of another place with that name', ['Valencia'], beds(200, '46')],
    ['that has too few beds there', ['Florence'], beds(49)],
    ['of places with other names', ['Ravenna', 'Emilia-Romagna', 'Flor'], beds(200)],
  ])('Given a table %s, When a city looks for its own, Then it has none', async (_, names, table) => {
    await expect(find(names, table).area).resolves.toBeNull();
  });

  it('Given a page that does not open, When a city looks for its table, Then it is an error, and not a city without beds', async () => {
    const reader = { readData: vi.fn<Reader['readData']>(), readPage: () => Promise.resolve(null) };

    await expect(findBedsArea(reader, { center: CENTER, reachKm: 7 }, ['Florence'])).rejects.toThrow(
      'https://insideairbnb.com/get-the-data/ has no tables of beds.',
    );
  });
});
