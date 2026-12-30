import { statfs } from 'node:fs/promises';

/**
 * Tells what a long work has done, each time with the minutes that went by, the memory it holds and the room that is left
 * on the disk: when it stops halfway, that is how one knows why. Each is a line of a list, for the page of the run.
 *
 * @param folder where it puts its files.
 */
export function createTeller(write: (text: string) => void, folder: string): (text: string) => Promise<void> {
  const start = Date.now();

  return async text => {
    const { bavail, bsize } = await statfs(folder);
    const minutes = Math.round((Date.now() - start) / 60_000);
    const memory = gigabytes(process.memoryUsage.rss());

    write(`- ${minutes} min, ${memory} GB of memory, ${gigabytes(bavail * bsize)} GB free on the disk: ${text}.\n`);
  };
}

/** Some bytes in gigabytes, as "3.2". */
export function gigabytes(bytes: number): string {
  return (bytes / 1e9).toFixed(1);
}
