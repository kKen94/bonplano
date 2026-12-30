import type { RemoteFile } from '../../src/models/remote-file.model.ts';

/** A file that is not on any network: it gives pieces of some bytes. */
export function fileOf(bytes: Buffer, url = 'https://data.example/file'): RemoteFile {
  return { url, bytes: bytes.length, read: (from, to) => Promise.resolve(bytes.subarray(from, to)) };
}
