import { existsSync, readFileSync, readdirSync } from 'node:fs';
import type { City, CityFiles } from 'core';
import type { CityEntry } from '../../src/models/city-data.model.ts';
import { CITY_FILES } from '../constants/cities.ts';

/**
 * Lists the cities that the app can show. One that somebody is still preparing has only some of its files: it is not
 * there until it has them all.
 *
 * @param from the folder that has one for each city.
 * @returns by name, what the form needs to know of each before the rest of it arrives.
 */
export function readyCities(from: string): CityEntry[] {
  return readdirSync(from, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(({ name }) => name)
    .filter(id => CITY_FILES.every(file => existsSync(`${from}/${id}/${file}`)))
    .map(id => entryOf(from, id))
    .sort((one, other) => one.name.localeCompare(other.name, 'en'));
}

function entryOf(from: string, id: string): CityEntry {
  const { name, onMap, timeZone, times } = readJson<City>(`${from}/${id}/city.json`);
  const { stays } = readJson<Pick<CityFiles, 'stays'>>(`${from}/${id}/stays.json`);
  const { events } = readJson<Pick<CityFiles, 'events'>>(`${from}/${id}/events.json`);

  return { id, onMap, name, timeZone, times, has: { stays: stays.length > 0, events: events.length > 0 } };
}

function readJson<Content>(file: string): Content {
  return JSON.parse(readFileSync(file, 'utf8')) as Content;
}
