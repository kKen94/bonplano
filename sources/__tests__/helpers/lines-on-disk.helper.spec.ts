import { mkdtemp, rm, writeFile } from 'node:fs/promises';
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

    await addLines(file, ['1', '"two"']);
    await addLines(file, ['{"three": 3}']);

    await expect(allOf(readLinesOf(file, 2))).resolves.toEqual([[1, 'two'], [{ three: 3 }]]);
  });

  // JSON leaves the last three as they are.
  it.each([
    ['a new line', '\n'],
    ['a carriage return', '\r\n'],
    ['a mark for the next line', '\u0085'],
    ['a line separator', '\u2028'],
    ['a paragraph separator', '\u2029'],
  ])('Given a text with %s in it, When it is read, Then it is still one thing', async (_, mark) => {
    const file = join(folder, 'things');
    const things = [{ hours: `breakfast${mark}dinner` }, { hours: 'dinner' }];

    await addLines(
      file,
      things.map(thing => JSON.stringify(thing)),
    );

    await expect(allOf(readLinesOf(file, 10))).resolves.toEqual([things]);
  });

  it('Given a thing longer than what the disk gives at a time, When it is read, Then it is whole', async () => {
    const file = join(folder, 'things');
    const long = 'è'.repeat(100_001);

    await addLines(file, [JSON.stringify(long), '2']);

    await expect(allOf(readLinesOf(file, 10))).resolves.toEqual([[long, 2]]);
  });

  it('Given a file that ends halfway through a thing, When it is read, Then it is not taken for a whole one', async () => {
    const file = join(folder, 'things');

    await writeFile(file, '{"three": 3}\n{"fo');

    await expect(allOf(readLinesOf(file, 10))).rejects.toThrow(SyntaxError);
  });

  it('Given a file where nothing was added, When it is read, Then it is there and it has nothing', async () => {
    const file = join(folder, 'nothing');

    await addLines(file, []);

    await expect(allOf(readLinesOf(file, 2))).resolves.toEqual([[]]);
  });
});
