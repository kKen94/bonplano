import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Attribution, WorldCity } from 'core';
import { allLanguages } from '../../src/helpers/language.helper.ts';
import type { CityList } from '../../src/models/city-data.model.ts';
import { CITIES, CITY_FILES } from '../constants/cities.ts';
import { cutWorld } from './cut-world.helper.ts';
import { readyCities } from './ready-cities.helper.ts';

/**
 * Writes the list of the cities of the world, cut in small files.
 *
 * @returns who publishes it, or null when nobody has made it yet: it is not one of the files that are made every night.
 */
function writeWorld(): Attribution | null {
  if (!existsSync(CITIES.world)) {
    return null;
  }

  const { attribution, cities } = JSON.parse(readFileSync(CITIES.world, 'utf8')) as {
    readonly attribution: Attribution;
    readonly cities: readonly WorldCity[];
  };

  mkdirSync(`${CITIES.to}/world`);
  cutWorld(cities, allLanguages()).forEach((part, index) => {
    writeFileSync(`${CITIES.to}/world/${index}.json`, JSON.stringify(part));
  });

  return attribution;
}

/** Puts the files of every city that is ready among the ones of the site, with the list of them all. */
export function copyCities(): void {
  const cities = readyCities(CITIES.from);

  // A city that is not there any more goes away from the copy too.
  rmSync(CITIES.to, { recursive: true, force: true });
  cities.forEach(({ id }) => {
    CITY_FILES.forEach(file => {
      cpSync(`${CITIES.from}/${id}/${file}`, `${CITIES.to}/${id}/${file}`);
    });
  });
  const list: CityList = { cities, world: writeWorld() };
  writeFileSync(`${CITIES.to}/index.json`, JSON.stringify(list));
}
