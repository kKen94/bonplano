import { describe, expect, it, vi } from 'vitest';
import { listBucket } from '../../src/helpers/bucket.helper.ts';
import type { Reader } from '../../src/models/reader.model.ts';
import { bucketList } from '../fixtures/bucket.fixture.ts';

const BUCKET = 'https://bucket.example/';

describe('listBucket', () => {
  it('Given a folder, When it is listed, Then its files are there with how long they are, and its folders', async () => {
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(
      bucketList({
        files: { 'maps/planet-1': 96_568_245_666, 'maps/planet-1.md5': 53 },
        folders: ['maps/2025/', 'maps/2026/'],
      }),
    );
    const { files, folders } = await listBucket({ readData }, BUCKET, { prefix: 'maps/' });

    expect(files.map(({ bytes, url }) => [url, bytes])).toEqual([
      ['https://bucket.example/maps/planet-1', 96_568_245_666],
      ['https://bucket.example/maps/planet-1.md5', 53],
    ]);
    expect(folders).toEqual(['maps/2025/', 'maps/2026/']);
    expect(readData.mock.calls[0]?.[0]).toBe(
      'https://bucket.example/?list-type=2&delimiter=%2F&prefix=maps%2F&start-after=',
    );
  });

  it('Given an empty folder, When it is listed, Then there is nothing', async () => {
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(bucketList({}));

    await expect(listBucket({ readData }, BUCKET, { prefix: 'maps/', after: 'maps/3' })).resolves.toEqual({
      files: [],
      folders: [],
    });
    expect(readData.mock.calls[0]?.[0]).toContain('start-after=maps%2F3');
  });

  it('Given a list that is cut short on its way, When it arrives, Then the reader knows that it is not whole', async () => {
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(bucketList({}));

    await listBucket({ readData }, BUCKET, { prefix: '' });

    const isWhole = readData.mock.calls[0]?.[1].isWhole;

    expect(isWhole?.(bucketList({}))).toBe(true);
    expect(isWhole?.(bucketList({}).subarray(0, 40))).toBe(false);
  });

  it('Given a folder with more names than a list holds, When it is listed, Then half of them is not taken for all', async () => {
    const readData = vi.fn<Reader['readData']>().mockResolvedValue(bucketList({ files: { a: 1 }, isCut: true }));

    await expect(listBucket({ readData }, BUCKET, { prefix: 'maps/' })).rejects.toThrow(
      'https://bucket.example/maps/ has more names than a list can hold.',
    );
  });
});
