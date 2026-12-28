import type { CityFiles } from '../../src/models/city-files.model.ts';
import type { City } from '../../src/models/city.model.ts';
import type { ListedEvent, ListedExhibition } from '../../src/models/listed-event.model.ts';
import type { ListedHours, ListedPlace, ListedPrice, PlaceUse } from '../../src/models/listed-place.model.ts';
import type { ListedStay } from '../../src/models/listed-stay.model.ts';
import { away, charge, span } from './evening.fixture.ts';

/** A Saturday, and the Sunday after it. */
export const SATURDAY = '2027-01-16';
export const SUNDAY = '2027-01-17';

/** A public holiday, on a Wednesday. */
export const EPIPHANY = '2027-01-06';

const REASONS = {
  certainty: 'low',
  recommendedBy: [],
  criticisedBy: [],
  gemReports: 0,
  prices: [],
  knownToVisitorsFrom: [],
} as const;

export function city(changes: Partial<City> = {}): City {
  return {
    id: 'a-city',
    onMap: 'n1',
    name: 'A city',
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
    rideFare: null,
    stayCharges: [charge()],
    holidays: { dates: ['01-06'], until: '2031-12-31', url: 'https://a-city.example/holidays', date: '2026-12-27' },
    ...changes,
  };
}

export function listedPrice(amount: number, changes: Partial<ListedPrice> = {}): ListedPrice {
  return { amount, estimated: false, of: null, url: 'https://a-menu.example', date: '2026-12-27', ...changes };
}

export function hours(text: string): ListedHours {
  return { text, url: 'https://a-place.example/hours', date: '2026-12-27' };
}

export function listedPlace(id: string, uses: readonly PlaceUse[], changes: Partial<ListedPlace> = {}): ListedPlace {
  return {
    id,
    name: `The ${id}`,
    address: null,
    website: null,
    position: away(0),
    hours: hours('Mo-Su 08:00-23:00'),
    foundClosed: null,
    uses,
    ...changes,
  };
}

export const MEAL = {
  type: 'meal',
  kind: 'restaurant',
  cuisine: 'regional',
  lunch: listedPrice(15),
  dinner: listedPrice(35),
  quality: 80,
  reasons: REASONS,
} satisfies PlaceUse;

export const BREAKFAST = { type: 'breakfast', price: listedPrice(4), quality: 70, reasons: REASONS } satisfies PlaceUse;

export const BAR = {
  type: 'bar',
  categories: ['wine'],
  price: listedPrice(12, { estimated: true }),
  quality: 60,
  reasons: REASONS,
} satisfies PlaceUse;

export const VISIT = {
  type: 'visit',
  categories: ['museum'],
  minutes: 90,
  price: listedPrice(6),
  quality: 50,
  reasons: REASONS,
} satisfies PlaceUse;

export function listedStay(id: string, changes: Partial<ListedStay> = {}): ListedStay {
  return {
    id,
    url: `https://beds.example/${id}`,
    area: 'Centre',
    position: away(0),
    kind: 'home',
    sleeps: 2,
    minNights: 1,
    price: 90,
    quality: 80,
    rating: 4.9,
    reviews: 120,
    ...changes,
  };
}

const LISTED = {
  url: 'https://agenda.example/event',
  address: null,
  position: away(0),
  price: listedPrice(20),
  quality: 50,
};

export function listedEvent(id: string, changes: Partial<ListedEvent> = {}): ListedEvent {
  return {
    ...LISTED,
    id,
    name: `The ${id}`,
    categories: ['concert'],
    times: [{ date: SATURDAY, ...span('21:00', '23:00') }],
    endEstimated: true,
    ...changes,
  };
}

export function listedExhibition(id: string, changes: Partial<ListedExhibition> = {}): ListedExhibition {
  return {
    ...LISTED,
    id,
    name: `The ${id}`,
    categories: ['exhibition'],
    from: '2026-12-01',
    to: '2027-02-28',
    hours: null,
    minutes: 60,
    ...changes,
  };
}

export function cityFiles(changes: Partial<CityFiles> = {}): CityFiles {
  return { city: city(), places: [], stays: [], events: [], exhibitions: [], ...changes };
}
