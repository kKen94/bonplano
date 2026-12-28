import type { Attribution, City, ListedEvent, ListedExhibition, ListedPlace, ListedStay } from 'core';
import { CITIES_FOLDER, PATIENCE } from '@/constants/fetching';
import type { CityData, CityEntry, Listed } from '@/models/city-data.model';

/** Reads a file of the site. Whatever goes wrong is an error: half a city would give plans that make no sense. */
async function readFile<Content>(path: string): Promise<Content> {
  const waiting = new AbortController();
  const timer = setTimeout(() => {
    waiting.abort();
  }, PATIENCE);

  try {
    const answer = await fetch(`${CITIES_FOLDER}/${path}`, { signal: waiting.signal });

    if (!answer.ok) {
      throw new Error(`"${path}" answers ${answer.status}.`);
    }

    return (await answer.json()) as Content;
  } finally {
    clearTimeout(timer);
  }
}

/** Reads the list of the cities, in the order they are shown. */
export function loadCities(): Promise<readonly CityEntry[]> {
  return readFile<readonly CityEntry[]>('index.json');
}

/** Reads everything about a city: its files are made every night, and are there together or not at all. */
export async function loadCity(id: string): Promise<CityData> {
  const [city, places, stays, events] = await Promise.all([
    readFile<City>(`${id}/city.json`),
    readFile<{ attribution: Attribution; places: ListedPlace[] }>(`${id}/places.json`),
    readFile<{ attribution: Attribution; stays: ListedStay[] }>(`${id}/stays.json`),
    readFile<{ attribution: Attribution; events: ListedEvent[]; exhibitions: ListedExhibition[] }>(`${id}/events.json`),
  ]);
  const listed: Listed[] = [...places.places, ...events.events, ...events.exhibitions];

  return {
    files: {
      city,
      places: places.places,
      stays: stays.stays,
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
