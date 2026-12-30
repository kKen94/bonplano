import { WORLD_MAP } from '../constants/world-map.ts';
import type { Reader } from '../models/reader.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import { listBucket } from './bucket.helper.ts';

/**
 * Finds the last map of the whole world that was published.
 *
 * @returns its file, and the day it was made.
 */
export async function findWorldMap(
  reader: Pick<Reader, 'readData'>,
): Promise<{ readonly file: RemoteFile; readonly date: string }> {
  const { bucket, folder, file: name } = WORLD_MAP;
  const { folders: years } = await listBucket(reader, bucket, { prefix: folder });

  // The last one first. In the first days of a year its folder can be there, and still be empty.
  for (const year of years.toReversed()) {
    const { files } = await listBucket(reader, bucket, { prefix: year });
    const maps = files.flatMap(file => {
      const [, ...day] = name.exec(file.url) ?? [];

      return day.length === 0 ? [] : [{ file, date: `20${day.join('-')}` }];
    });
    const last = maps.at(-1);

    if (last !== undefined) {
      return last;
    }
  }

  throw new Error(`${bucket}${folder} has no map of the world.`);
}
