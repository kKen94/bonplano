import type { Attribution } from 'core';
import type { CityList } from '../models/city-list.model.ts';

/**
 * Writes a file of a city, with one thing on each line: what changes from one day to the next is easy to see.
 *
 * @param attribution who published the data.
 * @param lists the lists of the file, by their name.
 */
export function toCityFile(attribution: Attribution, lists: Readonly<Record<string, CityList>>): string {
  const parts = Object.entries(lists).map(([name, things]) => {
    const lines = [...things].sort((a, b) => (a.id < b.id ? -1 : 1)).map(thing => JSON.stringify(thing));

    return `${JSON.stringify(name)}: [\n${lines.join(',\n')}\n]`;
  });

  return `{\n"attribution": ${JSON.stringify(attribution)},\n${parts.join(',\n')}\n}\n`;
}
