import { existsSync, readdirSync } from 'node:fs';
import { STARTING_FILES } from '../constants/facts.ts';

/** The names of the folders of the cities that can be made: one whose guides are still to be read is not there. */
export function readyFolders(data: URL): readonly string[] {
  return readdirSync(data, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(({ name }) => name)
    .filter(name => STARTING_FILES.every(file => existsSync(new URL(`${name}/${file}`, data))));
}
