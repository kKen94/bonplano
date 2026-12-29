import type { Position } from 'core';
import type { CityFacts } from '../../src/models/city-facts.model.ts';
import type { CityEvidence, NotedEvidence, NotedPlace } from '../../src/models/evidence.model.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';

export const TODAY = '2026-12-27';

/** How Inside Airbnb calls the city. */
export const BEDS_AREA = 'a-country/a-region/a-city';

/** The middle of the city. */
export const CENTER: Position = { latitude: 45, longitude: 9 };

/** So many kilometres north of the middle: a degree of latitude is 111.2. */
export function north(km: number): Position {
  return { latitude: CENTER.latitude + km / 111.2, longitude: CENTER.longitude };
}

/** What it takes to describe a city. Eating out costs there 80 in 2020, 100 in 2025 and 104 in 2026. */
export function facts(changes: Partial<CityFacts> = {}): CityFacts {
  return {
    id: 'a-city',
    onMap: 'n1',
    name: 'A city',
    language: 'it',
    timeZone: 'Europe/Rome',
    country: 'IT',
    currency: 'EUR',
    times: {
      breakfast: { earliest: 480, usual: 540, latest: 570 },
      morning: { earliest: 570, usual: 600, latest: 690 },
      lunch: { earliest: 750, usual: 780, latest: 840 },
      afternoon: { earliest: 870, usual: 930, latest: 1020 },
      dinner: { earliest: 1140, usual: 1200, latest: 1260 },
      evening: { earliest: 1200, usual: 1200, latest: 1380 },
    },
    rideFare: null,
    stayCharges: [],
    holidays: { dates: ['12-25', '01-06'], until: '2031-12-31', url: 'https://a-city.example/holidays', date: TODAY },
    center: CENTER,
    reachKm: 7,
    restaurantPrices: { byYear: { '2020': 80, '2025': 100, '2026': 104 }, url: 'https://prices.example', date: TODAY },
    visitorGuides: { food: ['for-tourists.example'], visit: ['sights.example'] },
    bedsArea: BEDS_AREA,
    agenda: {
      table: 'https://agenda.example/table',
      attribution: { by: 'A city', url: 'https://agenda.example', licence: 'CC-BY-4.0' },
    },
    ...changes,
  };
}

/** A page that recommends something, on a site of its own. */
export function pageOf(site: string): string {
  return `https://${site}.example/page`;
}

/** What makes a place recommended: one page that is for it. */
export function recommended(changes: Partial<NotedEvidence> = {}): NotedEvidence {
  return { voices: [{ url: pageOf('a-guide'), opinion: 'for', praises: ['tagliatelle'] }], ...changes };
}

/** What one spends somewhere, as a page wrote it this year. */
export function spend(amount: number, date = TODAY): { amount: number; url: string; date: string } {
  return { amount, url: 'https://a-menu.example', date };
}

/** A place that is on the map with the same name. */
export function noted(number: number, evidence: NotedPlace['evidence'], changes: Partial<NotedPlace> = {}): NotedPlace {
  return { id: `n${number.toString()}`, name: `Place ${number.toString()}`, evidence, ...changes };
}

/** Restaurants that nobody recommends, one for each amount: they only tell what one usually spends. */
export function restaurantsAt(...amounts: readonly number[]): NotedPlace[] {
  return amounts.map((amount, index) => noted(900 + index, { restaurant: { voices: [], spend: spend(amount) } }));
}

export function evidence(places: readonly NotedPlace[], changes: Partial<CityEvidence> = {}): CityEvidence {
  return { pages: { [pageOf('a-guide')]: { date: TODAY } }, places, leftOut: [], ...changes };
}

/** A place on the map, as `readMap` gives it. */
export function onMap(name: string, tags: Readonly<Record<string, string>> = {}): MapPlace {
  return {
    position: CENTER,
    tags: { name, ...tags },
    url: 'https://www.openstreetmap.org/node/1',
    date: '2026-05-01',
  };
}

/** The map of the places of some evidence, each with its own name and nothing else. */
export function mapOf(places: readonly NotedPlace[]): ReadonlyMap<string, MapPlace> {
  return new Map(places.map(({ id, name }) => [id, onMap(name)]));
}
