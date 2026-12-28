import { readdirSync } from 'node:fs';
import type { Reader } from '../models/reader.model.ts';
import { makeCity } from './make-city.helper.ts';

/**
 * Makes the files of some cities, one after the other: what goes wrong in one does not stop the others.
 *
 * @param data where the folders of the cities are.
 * @param names the folders to make. When there is none, all of them.
 * @param reader whatever reads from the network.
 * @param now the time it is.
 * @param tell whatever writes what happened, one city at a time.
 * @returns whether all of them were made.
 */
export async function makeCities(
  { data, names }: { readonly data: URL; readonly names: readonly string[] },
  reader: Reader,
  now: Date,
  tell: (text: string) => void,
): Promise<boolean> {
  const all = readdirSync(data, { withFileTypes: true }).filter(entry => entry.isDirectory());
  let areAllMade = true;

  for (const name of names.length > 0 ? names : all.map(folder => folder.name)) {
    const text = await makeCity(new URL(`${name}/`, data), reader, now).catch((error: unknown) => {
      areAllMade = false;

      return `## ${name} was not made\n\n${String(error)}\n\n`;
    });

    tell(text);
  }

  return areAllMade;
}
