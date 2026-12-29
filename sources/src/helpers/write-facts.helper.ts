import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { WorldCity } from 'core';
import { WORLD_FILE } from '../constants/map.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { CityEvidence } from '../models/evidence.model.ts';
import type { FoundFacts } from '../models/found-facts.model.ts';
import type { Reader } from '../models/reader.model.ts';
import type { KnownAlready, ReadyCity } from '../models/ready-city.model.ts';
import { cityFolders } from './city-folders.helper.ts';
import { findFacts } from './find-facts.helper.ts';
import { folderOf, whichCity } from './which-city.helper.ts';

/**
 * Writes the `city.json` of a new city from the open data.
 *
 * @param data where the folders of the cities are, with the lists of the cities of the world and of the guides.
 * @param asked its name or, when more than one has it, its id on the map.
 * @throws when that city has its file already: what somebody wrote is worth more.
 */
export async function writeFacts(data: URL, asked: string, reader: Reader, now: Date): Promise<FoundFacts> {
  const { cities } = readJson<{ readonly cities: readonly WorldCity[] }>(new URL(WORLD_FILE, data));
  const city = whichCity(cities, asked);
  const folder = new URL(`${folderOf(city)}/`, data);
  const file = new URL('city.json', folder);

  if (existsSync(file)) {
    throw new Error(`${city.name} has its city.json already, and it stays as it is.`);
  }

  const { guides } = readJson<Pick<KnownAlready, 'guides'>>(new URL('guides.json', data));
  const found = await findFacts(reader, city, { guides, ready: readyCities(data) }, now);

  mkdirSync(folder, { recursive: true });
  writeFileSync(file, `${JSON.stringify(found.facts, null, 2)}\n`);

  return found;
}

/** The cities whose guides have been read: they have both of the files that a program starts from. */
function readyCities(data: URL): readonly ReadyCity[] {
  return cityFolders(data).flatMap(name => {
    const facts = new URL(`${name}/city.json`, data);
    const evidence = new URL(`${name}/evidence.json`, data);

    return existsSync(facts) && existsSync(evidence)
      ? [{ facts: readJson<CityFacts>(facts), evidence: readJson<CityEvidence>(evidence) }]
      : [];
  });
}

function readJson<Content>(file: URL): Content {
  return JSON.parse(readFileSync(file, 'utf8')) as Content;
}
