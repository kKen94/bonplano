import type { Attribution, City, CityFiles, ListedPlace, MapEntry } from 'core';
import { CITIES_FOLDER } from '@/constants/fetching';
import { toFindable, toFindableCities } from '@/helpers/find-by-name.helper';
import { withPatience } from '@/helpers/patience.helper';
import type { CityData, CityList, CityMap, Listed } from '@/models/city-data.model';
import type { World, WorldPart } from '@/models/world.model';

/** Reads a file of the site. Whatever goes wrong is an error: half a city would give plans that make no sense. */
async function readFile<Content>(path: string): Promise<Content> {
  return withPatience(async signal => {
    const answer = await fetch(`${CITIES_FOLDER}/${path}`, { signal });

    if (!answer.ok) {
      throw new Error(`"${path}" answers ${answer.status}.`);
    }

    return (await answer.json()) as Content;
  });
}

/** Reads the list of the cities that are ready. */
export function loadCities(): Promise<CityList> {
  return readFile<CityList>('index.json');
}

/** Reads one of the parts of the list of the cities of the world. */
export async function loadWorld(part: number): Promise<World> {
  const { cities, countries } = await readFile<WorldPart>(`world/${part}.json`);

  return { cities: toFindableCities(cities), countries };
}

/** Reads what somebody can report in a city. */
export async function loadMap(id: string): Promise<CityMap> {
  const { attribution, places } = await readFile<{ attribution: Attribution; places: MapEntry[] }>(`${id}/map.json`);

  return { attribution, places: toFindable(places) };
}

/** Reads everything about a city: its files are made every night, and are there together or not at all. */
export async function loadCity(id: string): Promise<CityData> {
  const [city, places, stays, events] = await Promise.all([
    readFile<City>(`${id}/city.json`),
    readFile<{ attribution: Attribution; places: ListedPlace[] }>(`${id}/places.json`),
    readFile<{ attribution: Attribution | null; charges: CityFiles['stayCharges'] } & Pick<CityFiles, 'stays'>>(
      `${id}/stays.json`,
    ),
    readFile<{ attribution: Attribution | null } & Pick<CityFiles, 'events' | 'exhibitions'>>(`${id}/events.json`),
  ]);
  const listed: Listed[] = [...places.places, ...events.events, ...events.exhibitions];

  return {
    files: {
      city,
      places: places.places,
      stays: stays.stays,
      stayCharges: stays.charges,
      events: events.events,
      exhibitions: events.exhibitions,
    },
    attributions: { places: places.attribution, stays: stays.attribution, events: events.attribution },
    listed: new Map(listed.map(item => [item.id, item])),
    stays: new Map(stays.stays.map(stay => [stay.id, stay])),
    lastEvent: events.events
      .flatMap(({ times }) => times.map(({ date }) => date))
      .reduce((last, date) => (date > last ? date : last), ''),
  };
}
