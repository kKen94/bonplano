import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { writeBase } from '../../src/helpers/write-base.helper.ts';
import type { ReportCard } from '../../src/models/report-card.model.ts';
import { bucketList } from '../fixtures/bucket.fixture.ts';
import { CENTER, facts } from '../fixtures/city.fixture.ts';
import { overtureRow, tableOf } from '../fixtures/overture.fixture.ts';
import { mapOf } from '../fixtures/world-map.fixture.ts';

const NOW = new Date('2026-12-30T10:00:00Z');
const MAP = 'planet/pbf/2026/planet-261221.osm.pbf';
const TABLE = 'release/2026-12-16.0/theme=places/type=place/part-0';
const CARD: ReportCard = {
  about: 'A city.',
  withinKm: [3],
  evening: { budget: 200, people: 2, start: 1200 },
  times: facts().times,
  usualPrices: { restaurant: 35, pizza: 17, 'street-food': 13, bar: 12 },
  usualBed: 90,
  cities: [{ id: 'n1', name: 'A city', country: 'IT', group: 'anywhere', position: CENTER }],
};

describe('writeBase', () => {
  const files: Readonly<Record<string, Buffer>> = {
    [MAP]: mapOf({ points: [{ id: 1, ...CENTER, tags: { name: 'Uno', amenity: 'bar' } }] }),
    [TABLE]: tableOf([overtureRow('Uno', { basic_category: 'bar', taxonomy: null }), overtureRow('Due')]),
  };
  const bytesOf = (name: string): number => files[name]?.length ?? 0;
  const lists: Readonly<Record<string, Buffer>> = {
    'planet/pbf/': bucketList({ folders: ['planet/pbf/2026/'] }),
    'planet/pbf/2026/': bucketList({ files: { [MAP]: bytesOf(MAP) } }),
    'release/': bucketList({ folders: ['release/2026-12-16.0/'] }),
    'release/2026-12-16.0/theme=places/type=place/': bucketList({ files: { [TABLE]: bytesOf(TABLE) } }),
  };
  const reader = {
    readData: (url: string) => Promise.resolve(lists[new URL(url).searchParams.get('prefix') ?? ''] ?? Buffer.alloc(0)),
  };
  let home = '';

  beforeEach(async () => {
    home = await mkdtemp(join(tmpdir(), 'write-base-'));
    await writeFile(join(home, 'report-card.json'), JSON.stringify(CARD));
    // The files of the network, each asked for in pieces.
    vi.stubGlobal('fetch', (url: string, { headers }: { readonly headers: Readonly<Record<string, string>> }) => {
      const [, from, last] = /bytes=(\d+)-(\d+)/.exec(headers['Range'] ?? '') ?? [];
      const file = files[new URL(url).pathname.slice(1)];

      return Promise.resolve(new Response(file?.subarray(Number(from), Number(last) + 1), { status: 206 }));
    });
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await rm(home, { recursive: true });
  });

  const write = (tell: (text: string) => void = vi.fn()): Promise<string> => {
    return writeBase(pathToFileURL(`${home}/`), join(home, 'base'), reader, NOW, tell);
  };

  it('Given the last map and the last list, When the base is made, Then the page says from when they are, and judges it', async () => {
    const page = await write();

    expect(page).toContain('| On the map of 2026-12-21 | 1 |\n| In the list of Overture of 2026-12-16 | 2 |\n');
    expect(page).toContain('| A city (IT) | 3 km | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 |\n');
  });

  it('Given a base that was there before, When it is made again, Then only the new one is left', async () => {
    await mkdir(join(home, 'base', 'files'), { recursive: true });
    await writeFile(join(home, 'base', 'files', 'old.json'), 'old');
    await write();

    await expect(readdir(join(home, 'base'))).resolves.toEqual(['files']);
    await expect(readdir(join(home, 'base', 'files'))).resolves.not.toContain('old.json');
  });

  it('Given somebody who waits, When the base is made, Then they are told how far it is, and what room is left', async () => {
    const tell = vi.fn<(text: string) => void>();

    await write(tell);

    expect(tell).toHaveBeenCalledWith(
      expect.stringMatching(/^- 0 min, [\d.]+ GB of memory, [\d.]+ GB free on the disk: 1 places of the map\.\n$/),
    );
  });
});
