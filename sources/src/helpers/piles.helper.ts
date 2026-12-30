import { access, mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import type { Position } from 'core';
import { LINES_AT_ONCE, PILES } from '../constants/base.ts';
import type { Piles } from '../models/piles.model.ts';
import { areasNear } from './area.helper.ts';
import { addLines, readLinesOf } from './lines-on-disk.helper.ts';

/** Makes room for the places of the world in a folder, which has to be empty: a file for each part of the world. */
export async function createPiles<Place extends { readonly position: Position }>(
  folder: string,
  { characters, depth, edge }: { readonly characters: number; readonly depth: number; readonly edge: number } = PILES,
): Promise<Piles<Place>> {
  const waiting = new Map<string, string[]>();
  let size = 0;

  await mkdir(folder, { recursive: true });

  return { add, areas, take };

  async function add(places: readonly Place[]): Promise<void> {
    for (const place of places) {
      const line = JSON.stringify(place);

      for (const area of areasNear(place.position, depth, edge)) {
        const lines = waiting.get(area) ?? [];

        lines.push(line);
        waiting.set(area, lines);
        size += line.length;
      }
    }

    if (size > characters) {
      await putDown();
    }
  }

  async function putDown(): Promise<void> {
    for (const [area, lines] of waiting) {
      await addLines(join(folder, area), lines);
    }

    waiting.clear();
    size = 0;
  }

  async function areas(): Promise<readonly string[]> {
    await putDown();

    return (await readdir(folder)).sort();
  }

  async function take(area: string): Promise<readonly Place[]> {
    const file = join(folder, area);
    const isThere = await access(file).then(
      () => true,
      () => false,
    );
    const places: Place[] = [];

    if (isThere) {
      for await (const some of readLinesOf<Place>(file, LINES_AT_ONCE)) {
        places.push(...some);
      }
    }

    await rm(file, { force: true });

    return places;
  }
}
