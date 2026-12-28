import type { Listing } from '../models/listing.model.ts';
import { daysBetween } from './date.helper.ts';

/**
 * Reads a bed from the table of Inside Airbnb.
 *
 * @see https://insideairbnb.com/get-the-data/
 *
 * @returns null when something a plan needs is missing: a price, a rating, how many people can sleep there.
 */
export function readListing(row: Readonly<Record<string, string>>): Listing | null {
  const text = (name: string): string => row[name]?.trim() ?? '';
  const number = (name: string): number => (text(name) === '' ? NaN : Number(text(name).replaceAll(/[$,]/g, '')));
  const from = text('price_quote_checkin_date');
  const listing = {
    id: `airbnb-${text('id')}`,
    url: text('listing_url'),
    area: text('neighbourhood_cleansed'),
    position: { latitude: number('latitude'), longitude: number('longitude') },
    private: !/^(?:Private|Shared) room$/.test(text('room_type')),
    sleeps: number('accommodates'),
    minNights: number('minimum_nights'),
    rating: number('review_scores_rating'),
    reviews: number('number_of_reviews'),
    lastReview: text('last_review'),
    licence: text('license'),
    price: number('price'),
    from,
    nights: daysBetween(from, text('price_quote_checkout_date')),
  };
  const { minNights, nights, position, price, rating, reviews, sleeps } = listing;
  const needed = [position.latitude, position.longitude, sleeps, minNights, rating, reviews, price, nights];

  return needed.every(value => Number.isFinite(value)) && price > 0 && nights > 0 ? listing : null;
}
