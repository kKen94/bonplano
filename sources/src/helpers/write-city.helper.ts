import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { CityFile } from '../models/city-file.model.ts';
import type { CityList } from '../models/city-list.model.ts';
import { checkShrunk } from './check-shrunk.helper.ts';
import { toCityFile } from './city-file.helper.ts';

/**
 * Writes the files of a city, all of them or none: with new places and old events, it would be of two days at once.
 *
 * @throws when one of them would lose too much of what it has.
 */
export function writeCity(folder: URL, files: readonly CityFile[]): void {
  const lost = files.flatMap(({ lists, name }) => checkShrunk(listsIn(new URL(name, folder)), lists));

  if (lost.length > 0) {
    throw new Error(
      `too much is missing, so its files stay as they are:\n${lost.join('\n')}\n` +
        'When it is right, delete them and make them again.',
    );
  }

  for (const { attribution, lists, name } of files) {
    writeFileSync(new URL(name, folder), toCityFile(attribution, lists));
  }
}

/** The lists of a file as it is now: none the first time. */
function listsIn(file: URL): Readonly<Record<string, CityList>> {
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, CityList>) : {};
}
