import { BUCKET_LIST } from '../constants/bucket.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { Reader } from '../models/reader.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import { openRemoteFile } from './remote-file.helper.ts';

/**
 * Lists what a folder of open data holds: they are published in buckets of Amazon, which anybody can read.
 *
 * @see https://docs.aws.amazon.com/AmazonS3/latest/API/API_ListObjectsV2.html
 *
 * @param bucket its address, with the slash at the end.
 * @param after the name after which to begin: the list has a thousand names at most.
 * @returns the files, and the folders right inside it, in the order of their names.
 */
export async function listBucket(
  { readData }: Pick<Reader, 'readData'>,
  bucket: string,
  { after = '', prefix }: { readonly prefix: string; readonly after?: string },
): Promise<{ readonly files: readonly RemoteFile[]; readonly folders: readonly string[] }> {
  const question = new URLSearchParams({ 'list-type': '2', delimiter: '/', prefix, 'start-after': after });
  const answer = await readData(`${bucket}?${question.toString()}`, {
    days: DAYS_KEPT.data,
    isWhole: list => list.includes(BUCKET_LIST.end),
  });
  const list = answer.toString('utf8');

  if (!list.includes(BUCKET_LIST.whole)) {
    throw new Error(`${bucket}${prefix} has more names than a list can hold.`);
  }

  return {
    files: Array.from(list.matchAll(BUCKET_LIST.file), ([, name = '', bytes]) => {
      return openRemoteFile(`${bucket}${name}`, Number(bytes));
    }),
    folders: Array.from(list.matchAll(BUCKET_LIST.folder), ([, name = '']) => name),
  };
}
