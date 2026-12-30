import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPiles } from '../../src/helpers/piles.helper.ts';

const place = (id: string, latitude: number, longitude: number): Thing => ({ id, position: { latitude, longitude } });

interface Thing {
  readonly id: string;
  readonly position: { readonly latitude: number; readonly longitude: number };
}

describe('createPiles', () => {
  const bologna = place('Bologna', 44.5, 11.3);
  const santiago = place('Santiago', -33.4, -70.7);
  const greenwich = place('Greenwich', 51.5, 0.001);
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'piles-'));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  it('Given places of the whole world, When a part is taken, Then its places are there, and then no more', async () => {
    const piles = await createPiles<Thing>(join(folder, 'new'), { characters: 1000, depth: 1, edge: 0.01 });

    await piles.add([bologna, santiago]);
    await piles.add([greenwich]);

    await expect(piles.areas()).resolves.toEqual(['0', '1', '2']);
    await expect(piles.take('1')).resolves.toEqual([bologna, greenwich]);
    await expect(piles.take('1')).resolves.toEqual([]);
    await expect(piles.areas()).resolves.toEqual(['0', '2']);
  });

  it('Given a place right beyond the edge of a part, When the part is taken, Then the place is there too', async () => {
    const piles = await createPiles<Thing>(folder, { characters: 1000, depth: 1, edge: 0.01 });

    await piles.add([greenwich]);
    await piles.areas();

    await expect(piles.take('0')).resolves.toEqual([greenwich]);
    await expect(piles.take('1')).resolves.toEqual([greenwich]);
  });

  it('Given more places than the memory should hold, When they are added, Then they are on the disk', async () => {
    const piles = await createPiles<Thing>(folder, { characters: 100, depth: 1, edge: 0.01 });

    await piles.add([bologna]);
    await expect(readdir(folder)).resolves.toEqual([]);

    await piles.add([bologna]);
    await expect(readdir(folder)).resolves.toEqual(['1']);

    // The next one waits in the memory again: the disk would be slow if each of them went there on its own.
    await piles.add([bologna]);
    await expect(readFile(join(folder, '1'), 'utf8')).resolves.toMatch(/^.+\n.+\n$/);

    await piles.areas();
    await expect(piles.take('1')).resolves.toEqual([bologna, bologna, bologna]);
  });
});
