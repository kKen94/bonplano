import { parquetReadObjects } from 'hyparquet';
import { describe, expect, it, vi } from 'vitest';
import { findOverture, readOverture } from '../../src/helpers/overture.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { allOf } from '../fixtures/all-of.fixture.ts';
import { bucketList } from '../fixtures/bucket.fixture.ts';
import { overtureRow, tableOf } from '../fixtures/overture.fixture.ts';
import { fileOf } from '../fixtures/remote-file.fixture.ts';

vi.mock(import('hyparquet'), async importOriginal => {
  const real = await importOriginal();

  return { ...real, parquetReadObjects: vi.fn(real.parquetReadObjects) };
});

describe('findOverture', () => {
  it('Given two releases, When the places are looked for, Then they are the files of the last one', async () => {
    const last = 'release/2026-12-16.0/theme=places/type=place/';
    const readData = vi
      .fn<Reader['readData']>()
      .mockResolvedValueOnce(bucketList({ folders: ['release/2026-11-18.0/', 'release/2026-12-16.0/'] }))
      .mockResolvedValueOnce(bucketList({ files: { [`${last}part-0`]: 800, [`${last}part-1`]: 900 } }));
    const { date, files } = await findOverture({ readData });

    expect(date).toBe('2026-12-16');
    expect(files.map(({ bytes }) => bytes)).toEqual([800, 900]);
    expect(new URL(readData.mock.calls[1]?.[0] ?? '').searchParams.get('prefix')).toBe(last);
  });

  it.each([
    { what: 'no release', folders: [] },
    { what: 'a release without places', folders: ['release/2026-12-16.0/'] },
  ])('Given $what, When the places are looked for, Then it says so', async ({ folders }) => {
    const readData = vi
      .fn<Reader['readData']>()
      .mockResolvedValueOnce(bucketList({ folders }))
      .mockResolvedValueOnce(bucketList({}));

    await expect(findOverture({ readData })).rejects.toThrow('has no places.');
  });
});

describe('readOverture', () => {
  const rows = ['Uno', 'Due', 'Tre', 'Quattro', 'Cinque'].map((name, index) => {
    return overtureRow(name, { basic_category: index === 1 ? 'hair_salon' : 'restaurant', taxonomy: null });
  });

  it('Given a table in many parts, When it is read, Then the places come a part at a time, without what is not one', async () => {
    const parts = await allOf(readOverture(fileOf(tableOf(rows, 2))));

    expect(parts.map(places => places.map(({ tags }) => tags['name']))).toEqual([
      ['Uno'],
      ['Tre', 'Quattro'],
      ['Cinque'],
    ]);
  });

  it('Given a table, When it is read, Then each part is asked for once and whole', async () => {
    const file = fileOf(tableOf(rows, 2));
    const read = vi.fn(file.read);

    await allOf(readOverture({ ...file, read }));

    const pieces = read.mock.calls.filter(([, to]) => to < file.bytes).map(([from, to]) => to - from);

    // The end of the file, which says where the parts are, is asked for on its own.
    expect(pieces).toHaveLength(3);
    expect(read.mock.calls.length).toBeLessThanOrEqual(5);
  });

  it('Given a table that says it has more rows than there are, When it is read, Then it is broken', async () => {
    vi.mocked(parquetReadObjects).mockResolvedValueOnce([]);

    await expect(allOf(readOverture(fileOf(tableOf(rows))))).rejects.toThrow(
      'A part of Overture has 0 rows instead of 5.',
    );
  });
});
