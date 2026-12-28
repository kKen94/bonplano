import { readdirSync } from 'node:fs';

/** The names of the folders where the cities are. */
export function cityFolders(data: URL): readonly string[] {
  return readdirSync(data, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(({ name }) => name);
}
