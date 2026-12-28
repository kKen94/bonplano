import type { StayKind } from 'core';
import { BUILDINGS } from '../constants.ts';
import type { Listing } from '../models/listing.model.ts';
import { daysBetween } from './date.helper.ts';

/**
 * Reads a bed from the table of Inside Airbnb.
 *
 * @see https://insideairbnb.com/get-the-data/
 *
 * @returns null when something a plan needs is missing: a price, a rating, how many people can sleep there. Null for a
 *   bed in a room with strangers too: nobody should find themselves there without having asked.
 */
export function readListing(row: Readonly<Record<string, string>>): Listing | null {
  const text = (name: string): string => row[name]?.trim() ?? '';
  const number = (name: string): number => (text(name) === '' ? NaN : Number(text(name).replaceAll(/[$,]/g, '')));
  const from = text('price_quote_checkin_date');
  const kind = kindOf(text('room_type'), text('property_type'));
  const listing = {
    id: `airbnb-${text('id')}`,
    url: text('listing_url'),
    area: text('neighbourhood_cleansed'),
    position: { latitude: number('latitude'), longitude: number('longitude') },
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

  return kind !== null && needed.every(value => Number.isFinite(value)) && price > 0 && nights > 0
    ? { ...listing, kind }
    : null;
}

/** Where one would sleep, from the words of Airbnb for the room and for the building. */
function kindOf(room: string, building: string): StayKind | null {
  if (room === 'Entire home/apt') {
    return 'home';
  }

  if (room !== 'Private room' && room !== 'Hotel room') {
    return null;
  }

  if (BUILDINGS.guesthouse.test(building)) {
    return 'guesthouse';
  }

  return room === 'Hotel room' || BUILDINGS.hotel.test(building) ? 'hotel' : 'room';
}
