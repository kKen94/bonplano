import { createReadStream } from 'node:fs';
import { appendFile } from 'node:fs/promises';

/** Adds some lines to a file, which is there from then on even when they are none. */
export async function addLines(path: string, lines: readonly string[]): Promise<void> {
  await appendFile(path, lines.map(line => `${line}\n`).join(''));
}

/** Reads the things that a file has one on each line, so many at a time: they may be too many for the memory. */
export async function* readLinesOf<Thing>(path: string, atOnce: number): AsyncGenerator<readonly Thing[]> {
  let things: Thing[] = [];

  for await (const line of linesOf(path)) {
    things.push(JSON.parse(line) as Thing);

    if (things.length === atOnce) {
      yield things;
      things = [];
    }
  }

  yield things;
}

/**
 * Reads a file a line at a time. A line ends only where "\n" is, which JSON never leaves in a text: the reader of lines
 * of Node ends them also at two marks that JSON leaves as they are (U+2028 and U+2029), and people write them on the map.
 */
async function* linesOf(path: string): AsyncGenerator<string> {
  const pieces: AsyncIterable<string> = createReadStream(path, 'utf8');
  let rest = '';

  for await (const piece of pieces) {
    const lines = `${rest}${piece}`.split('\n');

    // The last one goes on in the next piece.
    rest = lines.splice(-1).join('');
    yield* lines;
  }

  if (rest !== '') {
    yield rest;
  }
}
