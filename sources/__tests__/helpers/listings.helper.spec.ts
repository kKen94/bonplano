import { describe, expect, it } from 'vitest';
import { readListing } from '../../src/helpers/listings.helper.ts';
import { bedRow } from '../fixtures/listing.fixture.ts';

describe('readListing', () => {
  it('Given a line of the table, When it is read, Then it is a bed with the price of some nights', () => {
    expect(readListing(bedRow())).toEqual({
      id: 'airbnb-42',
      url: 'https://www.airbnb.com/rooms/42',
      area: 'Navile',
      position: { latitude: 44.51, longitude: 11.34 },
      private: true,
      sleeps: 4,
      minNights: 2,
      rating: 4.91,
      reviews: 120,
      lastReview: '2026-09-10',
      licence: 'IT0001',
      price: 1234,
      from: '2026-09-29',
      nights: 3,
    });
  });

  it.each([
    ['Entire home/apt', true],
    ['Hotel room', true],
    ['Private room', false],
    ['Shared room', false],
  ])('Given a bed of the type "%s", When it is read, Then whether one is alone there is %s', (type, expected) => {
    expect(readListing(bedRow({ room_type: type }))?.private).toBe(expected);
  });

  it('Given a bed without a licence, When it is read, Then somebody else has to judge it', () => {
    expect(readListing(bedRow({ license: '' }))?.licence).toBe('');
  });

  it.each([
    ['price', ''],
    ['price', '$0.00'],
    ['review_scores_rating', ''],
    ['number_of_reviews', ' '],
    ['accommodates', ''],
    // Missing is not zero: a bed that does not say its shortest stay is not for one night.
    ['minimum_nights', ''],
    ['latitude', ''],
    ['longitude', 'n/a'],
    ['price_quote_checkin_date', ''],
    ['price_quote_checkout_date', '2026-09-29'],
  ])('Given a bed whose %s is "%s", When it is read, Then it is left out', (name, value) => {
    expect(readListing(bedRow({ [name]: value }))).toBeNull();
  });

  it('Given a table without one of the columns, When a line is read, Then it is left out', () => {
    const row = Object.entries(bedRow()).filter(([name]) => name !== 'price');

    expect(readListing(Object.fromEntries(row))).toBeNull();
  });
});
