import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { DAY_MILLISECONDS } from '../constants/reading.ts';

/**
 * Deletes what was read too long ago: otherwise the pages of the events that are over would pile up, night after night.
 *
 * @param folder where the reader keeps what it has read.
 * @param days how old a file can be.
 */
export async function forgetOlderThan(folder: string, days: number): Promise<void> {
  await mkdir(folder, { recursive: true });

  for (const name of await readdir(folder)) {
    const file = join(folder, name);
    const { mtimeMs } = await stat(file);

    if (Date.now() - mtimeMs > days * DAY_MILLISECONDS) {
      await rm(file);
    }
  }
}
