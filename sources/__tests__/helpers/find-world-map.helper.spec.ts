import { describe, expect, it } from 'vitest';
import { findWorldMap } from '../../src/helpers/find-world-map.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { bucketList } from '../fixtures/bucket.fixture.ts';

/** Reads from a bucket with these files, which are in folders by year. */
function readerOf(years: Readonly<Record<string, Readonly<Record<string, number>>>>): Pick<Reader, 'readData'> {
  return {
    readData: url => {
      const prefix = new URL(url).searchParams.get('prefix') ?? '';
      const files = years[prefix];

      return Promise.resolve(files === undefined ? bucketList({ folders: Object.keys(years) }) : bucketList({ files }));
    },
  };
}

describe('findWorldMap', () => {
  const december = {
    'planet/pbf/2026/planet-261214.osm.pbf': 96_000_000_000,
    'planet/pbf/2026/planet-261214.osm.pbf.md5': 53,
    'planet/pbf/2026/planet-261221.osm.pbf': 96_568_245_666,
    'planet/pbf/2026/planet-261221.osm.pbf.md5': 53,
  };

  it('Given the maps of some weeks, When the last one is looked for, Then it is that, with its day', async () => {
    const before = { 'planet/pbf/2025/planet-251229.osm.pbf': 90_000_000_000 };
    const { date, file } = await findWorldMap(readerOf({ 'planet/pbf/2025/': before, 'planet/pbf/2026/': december }));

    expect(date).toBe('2026-12-21');
    expect(file.bytes).toBe(96_568_245_666);
    expect(file.url).toMatch(/^https:.*\/planet\/pbf\/2026\/planet-261221\.osm\.pbf$/);
  });

  it('Given the first days of a year, When its folder is still empty, Then the map is the last of the year before', async () => {
    const years = { 'planet/pbf/2026/': december, 'planet/pbf/2027/': {} };

    await expect(findWorldMap(readerOf(years))).resolves.toMatchObject({ date: '2026-12-21' });
  });

  it('Given a bucket that has moved, When the map is looked for, Then it says that it is not there', async () => {
    await expect(findWorldMap(readerOf({}))).rejects.toThrow('has no map of the world');
  });
});
