import { existsSync, readFileSync } from 'node:fs';
import type { City, WorldCity } from 'core';
import { WORLD_FILE } from '../constants/map.ts';
import type { ReceivedReport } from '../models/received-report.model.ts';
import { readyFolders } from './ready-folders.helper.ts';

/**
 * Tells which cities people would like, for the page of a run: the one that most of them want is the first (ADR 0023).
 *
 * @param reports what people report, of every city.
 * @param data where the list of the world and the folders of the cities are.
 * @returns nothing when nobody asks for one. One that is ready by now is not there, and neither is one that does not
 *   exist: whoever sends a report can write anything in it.
 */
export function tellWanted(reports: readonly ReceivedReport[], data: URL): string {
  const ready = new Set(readyFolders(data).map(folder => read<City>(new URL(`${folder}/city.json`, data)).onMap));
  const wanted = new Map<string, number>();

  for (const { report } of reports) {
    if (report.kind === 'city' && !ready.has(report.city)) {
      wanted.set(report.city, (wanted.get(report.city) ?? 0) + 1);
    }
  }

  const lines = listOf(data)
    .flatMap(({ country, id, name }) => ({ id, name, country, people: wanted.get(id) ?? 0 }))
    .filter(({ people }) => people > 0)
    .sort((one, other) => other.people - one.people)
    .map(({ country, id, name, people }) => {
      return `- ${name}, ${country}: ${people} (https://www.openstreetmap.org/node/${id.slice(1)})`;
    });

  return lines.length === 0 ? '' : ['## Cities that people would like\n', ...lines, '', ''].join('\n');
}

function listOf(data: URL): readonly WorldCity[] {
  const file = new URL(WORLD_FILE, data);

  return existsSync(file) ? read<{ readonly cities: readonly WorldCity[] }>(file).cities : [];
}

function read<T>(file: URL): T {
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}
