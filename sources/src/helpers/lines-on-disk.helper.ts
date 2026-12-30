import { createReadStream } from 'node:fs';
import { appendFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';

/** Adds some lines to a file, which is there from then on even when they are none. */
export async function addLines(path: string, lines: readonly string[]): Promise<void> {
  await appendFile(path, lines.map(line => `${line}\n`).join(''));
}

/** Reads the things that a file has one on each line, so many at a time: they may be too many for the memory. */
export async function* readLinesOf<Thing>(path: string, atOnce: number): AsyncGenerator<readonly Thing[]> {
  let things: Thing[] = [];

  for await (const line of createInterface({ input: createReadStream(path), crlfDelay: Infinity })) {
    things.push(JSON.parse(line) as Thing);

    if (things.length === atOnce) {
      yield things;
      things = [];
    }
  }

  yield things;
}
