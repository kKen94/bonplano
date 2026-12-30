import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Position } from 'core';
import { BASE_INDEX } from '../constants/base.ts';
import type { BaseIndex } from '../models/base-index.model.ts';
import type { ListedBasePlace } from '../models/listed-base-place.model.ts';
import { nearestIn } from './area.helper.ts';
import { readBaseFile } from './base-file.helper.ts';
import { kmBetween } from './distance.helper.ts';

/** Finds the files of the base that have the places around a point: a phone downloads only them. */
export function filesAround({ files }: Pick<BaseIndex, 'files'>, center: Position, km: number): readonly string[] {
  return Object.keys(files).filter(area => kmBetween(center, nearestIn(area, center)) <= km);
}

/** Reads the places of the base around a point. */
export async function readAround(base: string, center: Position, km: number): Promise<readonly ListedBasePlace[]> {
  const index = JSON.parse(await readFile(join(base, BASE_INDEX), 'utf8')) as BaseIndex;
  const files = filesAround(index, center, km).map(area => readFile(join(base, `${area}.json`), 'utf8'));

  return (await Promise.all(files)).flatMap(readBaseFile).filter(place => kmBetween(center, place) <= km);
}
