import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { addLines, readLinesOf } from '../../src/helpers/lines-on-disk.helper.ts';
import { allOf } from '../fixtures/all-of.fixture.ts';

describe('readLinesOf', () => {
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'lines-'));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  it('Given things that were added in two times, When they are read, Then so many come at a time, in their order', async () => {
    const file = join(folder, 'things');

    await addLines(file, ['1', '"due\\u2028righe"']);
    await addLines(file, ['{"three": 3}']);

    await expect(allOf(readLinesOf(file, 2))).resolves.toEqual([[1, 'due\u2028righe'], [{ three: 3 }]]);
  });

  it('Given a file where nothing was added, When it is read, Then it is there and it has nothing', async () => {
    const file = join(folder, 'nothing');

    await addLines(file, []);

    await expect(allOf(readLinesOf(file, 2))).resolves.toEqual([[]]);
  });
});
