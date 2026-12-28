import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { Attribution, City, WorldCity } from 'core';
import { allLanguages } from '../../src/helpers/language.helper.ts';
import type { CityEntry, CityList } from '../../src/models/city-data.model.ts';
import { CITIES, CITY_FILES } from '../constants/cities.ts';
import { cutWorld } from './cut-world.helper.ts';

function readJson<Content>(file: string): Content {
  return JSON.parse(readFileSync(file, 'utf8')) as Content;
}

/** What the form needs to know of a city before the rest of it arrives. */
function entryOf(id: string): CityEntry {
  const { name, onMap, timeZone, times } = readJson<City>(`${CITIES.from}/${id}/city.json`);

  return { id, onMap, name, timeZone, times };
}

/**
 * Writes the list of the cities of the world, cut in small files.
 *
 * @returns who publishes it, or null when nobody has made it yet: it is not one of the files that are made every night.
 */
function writeWorld(): Attribution | null {
  if (!existsSync(CITIES.world)) {
    return null;
  }

  const { attribution, cities } = readJson<{ attribution: Attribution; cities: WorldCity[] }>(CITIES.world);

  mkdirSync(`${CITIES.to}/world`);
  cutWorld(cities, allLanguages()).forEach((part, index) => {
    writeFileSync(`${CITIES.to}/world/${index}.json`, JSON.stringify(part));
  });

  return attribution;
}

/** Puts the files of every city among the ones of the site, with the list of them all. */
export function copyCities(): void {
  const ids = readdirSync(CITIES.from, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(({ name }) => name);
  const cities = ids.map(entryOf).sort((one, other) => one.name.localeCompare(other.name, 'en'));

  // A city that is not there any more goes away from the copy too.
  rmSync(CITIES.to, { recursive: true, force: true });
  ids.forEach(id => {
    CITY_FILES.forEach(file => {
      cpSync(`${CITIES.from}/${id}/${file}`, `${CITIES.to}/${id}/${file}`);
    });
  });
  const list: CityList = { cities, world: writeWorld() };
  writeFileSync(`${CITIES.to}/index.json`, JSON.stringify(list));
}
