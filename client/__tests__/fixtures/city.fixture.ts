import type {
  Attribution,
  City,
  CityFiles,
  ListedEvent,
  ListedExhibition,
  ListedPlace,
  ListedPrice,
  ListedStay,
  MapEntry,
  PlaceUse,
  Position,
  Voice,
  WorldCity,
} from 'core';
import { cutWorld } from '../../scripts/helpers/cut-world.helper.ts';
import type { CityEntry } from '../../src/models/city-data.model.ts';

/*
 * An invented city, and one Wednesday at ten in the morning there. What an evening costs in it is easy to work out by
 * hand: 60 for two at the trattoria, 30 for the quartet, 90 for the bed and 4 of tourist tax make 184.
 */

export const NOW = Date.parse('2027-01-13T09:00:00Z');
export const WEDNESDAY = '2027-01-13';
export const SATURDAY = '2027-01-16';
export const SUNDAY = '2027-01-17';

/** One minute at 4.5 km/h is 75 metres of streets, so 57.7 in a straight line: a degree of latitude is 111,195. */
const DEGREES_IN_A_MINUTE = 75 / 1.3 / 111_195;

/** A place so many minutes on foot north of the middle of the city. */
export function away(minutes: number): Position {
  return { latitude: 45 + minutes * DEGREES_IN_A_MINUTE, longitude: 9 };
}

export const CITY: City = {
  id: 'sampletown',
  onMap: 'n1',
  name: 'Sampletown',
  language: 'it',
  timeZone: 'Europe/Rome',
  currency: 'EUR',
  times: {
    breakfast: { earliest: 480, usual: 540, latest: 570 },
    morning: { earliest: 570, usual: 600, latest: 690 },
    lunch: { earliest: 750, usual: 780, latest: 840 },
    afternoon: { earliest: 870, usual: 930, latest: 1020 },
    dinner: { earliest: 1140, usual: 1200, latest: 1260 },
    evening: { earliest: 1200, usual: 1200, latest: 1380 },
  },
  rideFare: { amount: 2, estimated: false, url: 'https://rides.example/fares', date: '2026-12-27' },
  holidays: { dates: ['01-06'], until: '2031-12-31', url: 'https://days.example/holidays', date: '2026-12-27' },
};

/** The tourist tax of the invented city: two for each person, for the first five nights. */
const STAY_CHARGES: CityFiles['stayCharges'] = [
  {
    name: 'tourist-tax',
    per: 'person',
    rates: [{ upTo: null, fixed: 2, share: 0, atMost: null }],
    mostNights: 5,
    estimated: false,
    url: 'https://sampletown.example/tax',
    date: '2026-12-27',
  },
];

export function price(amount: number, changes: Partial<ListedPrice> = {}): ListedPrice {
  return {
    amount,
    estimated: false,
    of: null,
    url: 'https://www.menus.example/prices',
    date: '2026-10-05',
    ...changes,
  };
}

/** What nobody knows the price of. */
export function guess(amount: number): ListedPrice {
  return { amount, estimated: true, of: null, url: null, date: null };
}

export function voice(publisher: string, changes: Partial<Voice> = {}): Voice {
  return {
    publisher,
    author: null,
    url: `https://www.${publisher}/a-page`,
    date: '2026-03-14',
    opinion: 'for',
    praises: [],
    ...changes,
  };
}

const REASONS: PlaceUse['reasons'] = {
  certainty: 'low',
  recommendedBy: [voice('a-guide.example')],
  criticisedBy: [],
  gemReports: 0,
  prices: [],
  knownToVisitorsFrom: [],
};

export function because(reasons: Partial<PlaceUse['reasons']>): PlaceUse['reasons'] {
  return { ...REASONS, ...reasons };
}

function place(id: string, name: string, uses: readonly PlaceUse[], changes: Partial<ListedPlace> = {}): ListedPlace {
  return {
    id,
    name,
    address: null,
    website: null,
    position: away(0),
    hours: { text: 'Mo-Su 08:00-24:00', url: 'https://hours.example/page', date: '2026-12-20' },
    foundClosed: null,
    uses,
    ...changes,
  };
}

export const TRATTORIA = place(
  'trattoria',
  'Trattoria Alfa',
  [
    {
      type: 'meal',
      kind: 'restaurant',
      cuisine: 'regional',
      lunch: price(18),
      dinner: price(30),
      quality: 90,
      reasons: because({
        recommendedBy: [
          voice('a-guide.example', { praises: ['tagliatelle'] }),
          voice('another-guide.example', { praises: ['tagliatelle', 'lasagne'], date: null }),
        ],
        prices: [
          { item: 'meal:a-guide.example', amount: 28, url: 'https://a-guide.example', date: '2026-03-14', usual: 32 },
          { item: 'tagliatelle', amount: 9.5, url: 'https://a-guide.example', date: '2026-03-14', usual: 12 },
        ],
      }),
    },
  ],
  { address: 'Via Alfa 1', website: 'https://trattoria-alfa.example' },
);

export const PIZZERIA = place('pizzeria', 'Pizzeria Beta', [
  {
    type: 'meal',
    kind: 'pizza',
    cuisine: 'italian',
    lunch: price(12),
    dinner: price(18),
    quality: 80,
    reasons: REASONS,
  },
]);

/** Nobody knows its prices, nor its hours. */
export const SUSHI = place(
  'sushi',
  'Gamma Sushi',
  [
    {
      type: 'meal',
      kind: 'restaurant',
      cuisine: 'japanese',
      lunch: guess(16),
      dinner: guess(33),
      quality: 70,
      reasons: REASONS,
    },
  ],
  { hours: null },
);

export const OSTERIA = place('osteria', 'Osteria Mu', [
  {
    type: 'meal',
    kind: 'restaurant',
    cuisine: 'seafood',
    lunch: price(17),
    dinner: price(28),
    quality: 74,
    reasons: REASONS,
  },
]);

export const PIADINA = place('piadina', 'Piadina Delta', [
  {
    type: 'meal',
    kind: 'street-food',
    cuisine: 'something-nobody-has-a-word-for',
    lunch: price(8),
    dinner: price(9),
    quality: 65,
    reasons: REASONS,
  },
]);

/** Somewhere for breakfast, and for a drink before dinner. */
export const CAFE = place('cafe', 'Caffè Epsilon', [
  { type: 'breakfast', price: price(4), quality: 80, reasons: REASONS },
  { type: 'bar', categories: ['aperitivo'], price: price(10), quality: 60, reasons: REASONS },
]);

export const BAKERY = place('bakery', 'Forno Zeta', [
  { type: 'breakfast', price: price(3), quality: 70, reasons: REASONS },
]);

export const COCKTAILS = place('cocktails', 'Eta Bar', [
  { type: 'bar', categories: ['cocktails'], price: guess(12), quality: 75, reasons: REASONS },
]);

export const BEERS = place('beers', 'Birreria Theta', [
  { type: 'bar', categories: ['beer'], price: price(8), quality: 65, reasons: REASONS },
]);

export const WINES = place('wines', 'Enoteca Nu', [
  { type: 'bar', categories: ['aperitivo'], price: price(9), quality: 58, reasons: REASONS },
]);

export const MUSEUM = place('museum', 'Museo Iota', [
  { type: 'visit', categories: ['museum'], minutes: 90, price: price(8), quality: 80, reasons: REASONS },
]);

export const PARK = place(
  'park',
  'Parco Kappa',
  [{ type: 'visit', categories: ['park'], minutes: 45, price: price(0, { url: null }), quality: 60, reasons: REASONS }],
  { hours: null },
);

function stay(id: string, changes: Partial<ListedStay> = {}): ListedStay {
  return {
    id,
    url: `https://beds.example/${id}`,
    area: 'Centre',
    position: away(0),
    kind: 'home',
    sleeps: 4,
    minNights: 1,
    price: 90,
    quality: 85,
    rating: 4.9,
    reviews: 120,
    ...changes,
  };
}

export const FLAT = stay('flat');
export const GUESTHOUSE = stay('guesthouse', { kind: 'guesthouse', price: 60, quality: 75, rating: 4.75, reviews: 40 });
export const ROOM = stay('room', { kind: 'room', price: 40, quality: 60, rating: 4.7, reviews: 20 });
export const ATTIC = stay('attic', { area: 'North', price: 76, quality: 70, rating: 5, reviews: 1 });

const LISTED = {
  url: 'https://agenda.example/event',
  address: 'Piazza Sigma 2',
  position: away(0),
  price: price(15),
  quality: 85,
};

function event(id: string, name: string, changes: Partial<ListedEvent> = {}): ListedEvent {
  return {
    ...LISTED,
    id,
    name,
    categories: ['concert'],
    // From a quarter to ten to a quarter past eleven.
    times: [{ date: SATURDAY, from: 1305, to: 1395 }],
    endEstimated: true,
    ...changes,
  };
}

export const QUARTET = event('quartet', 'The quartet');

/** It starts at nine: who has dinner at eight, at a table, does not make it. */
export const COMEDY = event('comedy', 'Comedy night', {
  categories: ['comedy'],
  times: [{ date: SATURDAY, from: 1260, to: 1350 }],
  price: price(10),
  quality: 75,
  endEstimated: false,
});

export const MARKET = event('market', 'The market', {
  categories: ['other'],
  times: [{ date: SUNDAY, from: 600, to: 690 }],
  price: price(0),
  quality: 70,
});

export const PHOTOGRAPHS: ListedExhibition = {
  ...LISTED,
  id: 'photographs',
  name: 'Photographs',
  categories: ['exhibition'],
  price: price(5),
  quality: 78,
  from: '2026-12-01',
  to: '2027-02-28',
  hours: { text: 'Mo-Su 10:00-19:00', url: 'https://agenda.example/photographs', date: '2026-12-27' },
  minutes: 60,
};

export const EVERYTHING: CityFiles = {
  city: CITY,
  places: [TRATTORIA, PIZZERIA, SUSHI, OSTERIA, PIADINA, CAFE, BAKERY, COCKTAILS, BEERS, WINES, MUSEUM, PARK],
  stays: [FLAT, GUESTHOUSE, ATTIC, ROOM],
  stayCharges: STAY_CHARGES,
  events: [QUARTET, COMEDY, MARKET],
  exhibitions: [PHOTOGRAPHS],
};

/** One table, one bed and one concert: there is one evening to propose, and it costs 184. */
export const ONE_EVENING: CityFiles = {
  city: CITY,
  places: [TRATTORIA],
  stays: [FLAT],
  stayCharges: STAY_CHARGES,
  events: [QUARTET],
  exhibitions: [],
};

/** The same city if nobody published its beds, nor its events. */
export const ONLY_PLACES: CityFiles = { ...EVERYTHING, stays: [], stayCharges: null, events: [], exhibitions: [] };

export const ATTRIBUTIONS: Readonly<Record<'places' | 'stays' | 'events', Attribution>> = {
  places: { by: 'The mappers', url: 'https://map.example', licence: 'ODbL-1.0', date: '2027-01-13' },
  stays: { by: 'The beds', url: 'https://beds.example', licence: 'CC-BY-4.0', date: '2026-09-19' },
  events: { by: 'The town', url: 'https://agenda.example', licence: 'CC-BY-4.0', date: '2027-01-13' },
};

/** What somebody can report there: the map knows the address of one, the street near another, and nothing of the others. */
export const ON_THE_MAP: readonly MapEntry[] = [
  { id: 'n11', name: 'Caffè Omega', address: 'Via Omega 3', near: null },
  { id: 'n12', name: 'Osteria del Sole', address: null, near: 'Via Rho' },
  { id: 'n13', name: 'Osteria Tau', address: null, near: null },
  { id: 'trattoria', name: 'Trattoria Alfa', address: 'Via Alfa 1', near: null },
  ...Array.from({ length: 8 }, (_, n) => ({ id: `n2${n}`, name: `Bar ${n}`, address: null, near: null })),
];

/** The cities of a small world. The first one is the invented city: the only one that is ready. */
export const WORLD: readonly WorldCity[] = [
  { id: 'n1', name: 'Sampletown', country: 'IT', people: 40_000 },
  { id: 'n2', name: 'Lisboa', names: { en: 'Lisbon', it: 'Lisbona' }, country: 'PT', people: 545_000 },
  { id: 'n3', name: "L'Aquila", country: 'IT', people: 69_000 },
  { id: 'n4', name: 'Samara', country: 'RU', people: 1_163_000 },
  { id: 'n5', name: 'San Pi', country: 'IT', near: 'Sampletown' },
  { id: 'n6', name: 'Y', country: 'FR', people: 90 },
];

/** What the list of the cities says of one. */
export function cityEntry({ city: { id, name, onMap, timeZone, times }, events, stays }: CityFiles): CityEntry {
  return { id, onMap, name, timeZone, times, has: { stays: stays.length > 0, events: events.length > 0 } };
}

/** The files of the site for some cities, by address, as `scripts/copy-cities.ts` puts them there. */
export function siteFiles(...cities: readonly CityFiles[]): Record<string, unknown> {
  const parts = cutWorld(WORLD, ['en', 'it']).map((part, index): [string, unknown] => [
    `/cities/world/${index}.json`,
    part,
  ]);
  const files = cities.flatMap(({ city, events, exhibitions, places, stayCharges, stays }): [string, unknown][] => [
    [`/cities/${city.id}/city.json`, city],
    [`/cities/${city.id}/places.json`, { attribution: ATTRIBUTIONS.places, places }],
    [
      `/cities/${city.id}/stays.json`,
      { attribution: stays.length === 0 ? null : ATTRIBUTIONS.stays, charges: stayCharges, stays },
    ],
    [
      `/cities/${city.id}/events.json`,
      { attribution: events.length === 0 ? null : ATTRIBUTIONS.events, events, exhibitions },
    ],
    [`/cities/${city.id}/map.json`, { attribution: ATTRIBUTIONS.places, places: ON_THE_MAP }],
  ]);

  return {
    '/cities/index.json': { cities: cities.map(cityEntry), world: ATTRIBUTIONS.places },
    ...Object.fromEntries([...parts, ...files]),
  };
}
