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
      kind: 'home',
      sleeps: 4,
      minNights: 2,
      rating: 4.91,
      reviews: 120,
      lastReview: '2026-09-10',
      licence: 'IT0001',
      price: 1234,
      taxes: 0,
      from: '2026-09-29',
      nights: 3,
    });
  });

  it.each([
    ['Entire home/apt', 'Entire rental unit', 'home'],
    ['Entire home/apt', 'Entire bed and breakfast', 'home'],
    ['Private room', 'Room in hotel', 'hotel'],
    ['Private room', 'Room in boutique hotel', 'hotel'],
    ['Private room', 'Room in aparthotel', 'hotel'],
    ['Private room', 'Private room in hostel', 'hotel'],
    ['Hotel room', 'Room in serviced apartment', 'hotel'],
    ['Hotel room', 'Room in resort', 'hotel'],
    ['Private room', 'Private room in bed and breakfast', 'guesthouse'],
    ['Private room', 'Private room in guesthouse', 'guesthouse'],
    ['Private room', 'Private room in pension', 'guesthouse'],
    ['Hotel room', 'Room in bed and breakfast', 'guesthouse'],
    ['Private room', 'Private room in rental unit', 'room'],
    ['Private room', 'Private room in guest suite', 'room'],
    ['Private room', 'Private room in serviced apartment', 'room'],
    ['Private room', 'Private room', 'room'],
    ['Private room', '', 'room'],
  ])('Given a "%s" that is a "%s", When it is read, Then where one would sleep is a %s', (room, property, kind) => {
    expect(readListing(bedRow({ property_type: property, room_type: room }))?.kind).toBe(kind);
  });

  it.each([
    ['its site has added the taxes', '{"quote":{"taxes":"42.00"}}', 14],
    ['it says that there are none', '{"quote":{"taxes":"0.00"}}', 0],
    ['it says nothing of them', '{"quote":{}}', 0],
    ['they are more than the price', '{"quote":{"taxes":"4000.00"}}', 0],
    ['they are not a number', '{"quote":{"taxes":"included"}}', 0],
    ['it has no quote', '{}', 0],
    ['its quote cannot be read', 'n/a', 0],
    ['its quote is missing', '', 0],
  ])('Given a price for three nights, When %s, Then of each night %s is %i of taxes', (_, quote, taxes) => {
    expect(readListing(bedRow({ price_quote_raw: quote }))).toMatchObject({ price: 1234, taxes });
  });

  it('Given a bed in a room with strangers, When it is read, Then it is left out', () => {
    expect(readListing(bedRow({ property_type: 'Shared room in hostel', room_type: 'Shared room' }))).toBeNull();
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
