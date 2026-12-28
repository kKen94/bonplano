import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { City } from 'core';
import { CITIES, CITY_FILES } from '../constants/cities.ts';

/** What the form needs to know of a city before the rest of it arrives. */
function entryOf(id: string): Pick<City, 'id' | 'name' | 'timeZone' | 'times'> {
  const { name, timeZone, times } = JSON.parse(readFileSync(`${CITIES.from}/${id}/city.json`, 'utf8')) as City;

  return { id, name, timeZone, times };
}

/** Puts the files of every city among the ones of the site, with the list of them all. */
export function copyCities(): void {
  const ids = readdirSync(CITIES.from, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(({ name }) => name);
  const entries = ids.map(entryOf).sort((one, other) => one.name.localeCompare(other.name, 'en'));

  // A city that is not there any more goes away from the copy too.
  rmSync(CITIES.to, { recursive: true, force: true });
  ids.forEach(id => {
    CITY_FILES.forEach(file => {
      cpSync(`${CITIES.from}/${id}/${file}`, `${CITIES.to}/${id}/${file}`);
    });
  });
  writeFileSync(`${CITIES.to}/index.json`, JSON.stringify(entries));
}
