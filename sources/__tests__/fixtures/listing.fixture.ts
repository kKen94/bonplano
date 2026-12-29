import { gzipSync } from 'node:zlib';
import type { Charge } from 'core';
import type { Listing } from '../../src/models/listing.model.ts';
import { CENTER } from './city.fixture.ts';

/** The day the table of the beds was made. */
export const TABLE_DATE = '2026-09-19';

/** The page that lists the tables, each for an area and a day. */
export function bedsPage(...tables: readonly (readonly [area: string, date: string])[]): string {
  const links = tables.map(([area, date]) => `<a href="${bedsTableUrl(area, date)}">listings.csv.gz</a>`);

  return `<html><body><h2>Get the data</h2>${links.join('\n')}</body></html>`;
}

export function bedsTableUrl(area: string, date: string): string {
  return `https://data.insideairbnb.com/${area}/${date}/data/listings.csv.gz`;
}

/** A bed that can be proposed: a flat for two in the middle of the city, 100 for each of two usual nights. */
export function listing(id: string, changes: Partial<Listing> = {}): Listing {
  return {
    id,
    url: `https://beds.example/${id}`,
    area: 'Centre',
    position: CENTER,
    kind: 'home',
    sleeps: 2,
    minNights: 1,
    rating: 4.8,
    reviews: 100,
    lastReview: '2026-09-01',
    licence: 'IT0001',
    price: 100,
    taxes: 0,
    // A Tuesday.
    from: '2026-09-22',
    nights: 2,
    ...changes,
  };
}

/** A tourist tax that asks something to each person for each night. */
export function tax(rate: Partial<Charge['rates'][number]>, changes: Partial<Charge> = {}): Charge {
  return {
    name: 'tourist-tax',
    per: 'person',
    rates: [{ upTo: null, fixed: 0, share: 0, atMost: null, ...rate }],
    mostNights: null,
    estimated: false,
    url: 'https://a-city.example/tax',
    date: TABLE_DATE,
    ...changes,
  };
}

/** So many beds, all alike but for what is asked. */
export function listings(count: number, name: string, changes: (index: number) => Partial<Listing>): Listing[] {
  return Array.from({ length: count }, (_, index) => listing(`${name}-${index.toString()}`, changes(index)));
}

/** A line of the table of Inside Airbnb. */
export function bedRow(changes: Readonly<Record<string, string>> = {}): Record<string, string> {
  return {
    id: '42',
    listing_url: 'https://www.airbnb.com/rooms/42',
    neighbourhood_cleansed: 'Navile',
    latitude: '44.51',
    longitude: '11.34',
    property_type: 'Entire rental unit',
    room_type: 'Entire home/apt',
    accommodates: '4',
    minimum_nights: '2',
    review_scores_rating: '4.91',
    number_of_reviews: '120',
    last_review: '2026-09-10',
    license: 'IT0001',
    price: '$1,234.00',
    price_quote_checkin_date: '2026-09-29',
    price_quote_checkout_date: '2026-10-02',
    price_quote_raw: '{"quote":{"taxes":null,"total_price":"3702"}}',
    ...changes,
  };
}

/** The table as it is downloaded, with some of the lines above. */
export function bedsTable(...rows: readonly Readonly<Record<string, string>>[]): Buffer {
  const lines = [Object.keys(bedRow()), ...rows.map(row => Object.values(row))];

  return gzipSync(lines.map(line => line.map(value => `"${value.replaceAll('"', '""')}"`).join()).join('\n'));
}
