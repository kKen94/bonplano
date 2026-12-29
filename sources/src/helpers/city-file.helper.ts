import type { CityFile } from '../models/city-file.model.ts';

/** Writes a file of a city, with one thing on each line: what changes from one day to the next is easy to see. */
export function toCityFile({ attribution, facts = {}, lists }: Omit<CityFile, 'name'>): string {
  const heads = Object.entries({ attribution, ...facts }).map(([name, fact]) => {
    return `${JSON.stringify(name)}: ${JSON.stringify(fact)}`;
  });
  const parts = Object.entries(lists).map(([name, things]) => {
    const lines = [...things].sort((a, b) => (a.id < b.id ? -1 : 1)).map(thing => JSON.stringify(thing));

    return `${JSON.stringify(name)}: [\n${lines.join(',\n')}\n]`;
  });

  return `{\n${[...heads, ...parts].join(',\n')}\n}\n`;
}
