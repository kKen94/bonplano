import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeBase } from '../../src/helpers/make-base.helper.ts';
import { readAround } from '../../src/helpers/read-around.helper.ts';
import type { BaseCounts } from '../../src/models/base-counts.model.ts';
import type { BaseIndex } from '../../src/models/base-index.model.ts';
import type { OvertureRow } from '../../src/models/overture-row.model.ts';
import { CENTER } from '../fixtures/city.fixture.ts';
import { overtureRow, tableOf } from '../fixtures/overture.fixture.ts';
import { fileOf } from '../fixtures/remote-file.fixture.ts';
import { type DrawnMap, type DrawnPoint, mapOf } from '../fixtures/world-map.fixture.ts';

const BAR = { amenity: 'bar' };
const point = (id: number, name: string, changes: Partial<DrawnPoint> = {}): DrawnPoint => {
  return { id, ...CENTER, tags: { name, ...BAR }, ...changes };
};

describe('makeBase', () => {
  let folder = '';
  const tell = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'base-'));
    tell.mockClear();
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  function make(map: DrawnMap, ...tables: readonly (readonly OvertureRow[])[]): Promise<BaseCounts> {
    return makeBase(
      {
        map: { file: fileOf(mapOf(map)), date: '2026-12-21' },
        overture: { files: tables.map(rows => fileOf(tableOf(rows))), date: '2026-12-16' },
      },
      { base: join(folder, 'files'), work: join(folder, 'work') },
      tell,
    );
  }

  const namesAround = async (km: number): Promise<string[]> => {
    return (await readAround(join(folder, 'files'), CENTER, km)).map(({ name }) => name).sort();
  };

  it('Given a map and a list, When the base is made, Then it has the places of both, each once, and counts them', async () => {
    const counts = await make(
      { points: [point(1, 'Uno'), point(2, 'Due'), point(3, 'Far away', { latitude: -33, longitude: -70 })] },
      [overtureRow('Uno', { basic_category: 'bar', taxonomy: null })],
      [
        overtureRow('Tre'),
        overtureRow('Not sure', { confidence: 0.5 }),
        overtureRow('Hair', { basic_category: 'salon', taxonomy: null }),
      ],
    );

    await expect(namesAround(5)).resolves.toEqual(['Due', 'Tre', 'Uno']);
    expect(counts).toMatchObject({ onMap: 3, elsewhere: 3, places: 4, confirmed: 1, onlyElsewhere: 1, files: 2 });
  });

  it('Given the files, When their list is read, Then it says how many places each has, and whose data they are', async () => {
    const { bytes } = await make({ points: [point(1, 'Uno'), point(2, 'Due')] });
    const names = await readdir(join(folder, 'files'));
    const [file = ''] = names.filter(name => name !== 'index.json');
    const index = JSON.parse(await readFile(join(folder, 'files', 'index.json'), 'utf8')) as BaseIndex;

    expect(index.files).toEqual({ [file.replace('.json', '')]: 2 });
    expect(index.attributions).toEqual({
      map: {
        by: 'OpenStreetMap contributors',
        url: 'https://www.openstreetmap.org/copyright',
        licence: 'ODbL-1.0',
        date: '2026-12-21',
      },
      overture: expect.objectContaining({
        by: expect.stringContaining('Foursquare Labs, Inc.') as unknown,
        date: '2026-12-16',
      }) as unknown,
    });
    expect((await readFile(join(folder, 'files', file))).length).toBe(bytes);
  });

  it('Given a chain that is marked on the other side of the world, When the base is made, Then it is nowhere', async () => {
    const marked = [1, 2, 3].map(id => {
      return point(id, 'Star Coffee', {
        latitude: -33 - id,
        longitude: -70,
        tags: { name: 'Star Coffee', ...BAR, brand: 'Star Coffee' },
      });
    });

    await make({ points: [...marked, point(4, 'Star Coffee'), point(5, 'Uno')] }, [overtureRow('Star Coffee')]);

    await expect(namesAround(5)).resolves.toEqual(['Uno']);
  });

  it('Given names that somebody is not sure of, When the chains are learnt, Then those do not count', async () => {
    const doubtful = Array.from({ length: 4 }, (_, index) => {
      const place = {
        brand: { names: { primary: 'Uno' } },
        bbox: { xmin: 60 + index, xmax: 60 + index, ymin: 0, ymax: 0 },
      };

      return overtureRow(
        'Uno',
        index < 2 ? { ...place, confidence: 0.5 } : { ...place, operating_status: 'permanently_closed' },
      );
    });

    await make({ points: [point(1, 'Uno')] }, doubtful);

    await expect(namesAround(5)).resolves.toEqual(['Uno']);
  });

  it('Given a place on each side of the edge between two parts, When the base is made, Then each is there once', async () => {
    // The world is halved at Greenwich: what the list has on one side is the place that the map has on the other.
    const greenwich = { latitude: 51.5, longitude: 0.0004 };
    const { places } = await make({ points: [point(1, 'Uno', greenwich)] }, [
      overtureRow('Uno', { bbox: { xmin: -0.0004, xmax: -0.0004, ymin: 51.5, ymax: 51.5 } }),
    ]);

    expect(places).toBe(1);
  });

  it('Given work that takes hours, When it goes on, Then whoever waits is told each step', async () => {
    await make({ points: [point(1, 'Uno')], groups: [{ id: 1, members: [] }] }, [overtureRow('Uno')], []);

    expect(tell.mock.calls.flat()).toEqual([
      '1 places of the map',
      '1 places of Overture, from 1 of 2 files',
      '1 places of Overture, from 2 of 2 files',
      'the base has 1 places in 1 files',
    ]);
  });
});
