import { mkdtemp, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { forgetOlderThan } from '../../src/helpers/forget.helper.ts';

describe('forgetOlderThan', () => {
  let folder = '';

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), 'forget-'));
  });

  afterEach(async () => {
    await rm(folder, { recursive: true });
  });

  it('Given pages of many days, When the old ones are forgotten, Then the others are still there', async () => {
    for (const days of [0, 29, 31, 400]) {
      const file = join(folder, days.toString());
      const then = new Date(Date.now() - days * 86_400_000);

      await writeFile(file, 'a page');
      await utimes(file, then, then);
    }

    await forgetOlderThan(folder, 30);

    await expect(readdir(folder).then(names => names.sort())).resolves.toEqual(['0', '29']);
  });

  it('Given a computer where nothing was ever read, When the old pages are forgotten, Then there is where to keep new ones', async () => {
    await forgetOlderThan(join(folder, 'new', 'one'), 30);

    await expect(readdir(join(folder, 'new'))).resolves.toEqual(['one']);
  });
});
