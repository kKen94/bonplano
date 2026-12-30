import { describe, expect, it } from 'vitest';
import { toOtherPlace } from '../../src/helpers/overture-row.helper.ts';
import type { OvertureRow } from '../../src/models/overture-row.model.ts';
import { overtureRow } from '../fixtures/overture.fixture.ts';

const kindOf = (basic_category: string | null, primary: string | null = basic_category): OvertureRow => {
  return overtureRow('Da Gianni', { basic_category, taxonomy: { primary } });
};

describe('toOtherPlace', () => {
  it('Given a place with all that Overture can know, When it is written as the map does, Then it is all there', () => {
    const row = overtureRow('Da Gianni', {
      taxonomy: { primary: 'sushi_restaurant' },
      confidence: 0.97,
      websites: ['https://da-gianni.example', 'https://another.example'],
      addresses: [{ freeform: 'Via Roma, 7' }],
      brand: { wikidata: 'Q1', names: { primary: 'Gianni' } },
      // A box as small as these numbers can make it, with the place in the middle.
      bbox: { xmin: 11.34299, xmax: 11.34301, ymin: 44.49379, ymax: 44.49381 },
    });

    expect(toOtherPlace(row)).toEqual({
      id: 'oDa Gianni',
      position: { latitude: 44.4938, longitude: 11.343 },
      tags: {
        name: 'Da Gianni',
        amenity: 'restaurant',
        cuisine: 'sushi',
        'addr:street': 'Via Roma, 7',
        website: 'https://da-gianni.example',
        brand: 'Gianni',
      },
      confidence: 0.97,
      isClosed: false,
    });
  });

  it('Given a place of which almost nothing is known, When it is written, Then nothing is made up', () => {
    const row = overtureRow(' Da Gianni ', {
      id: '1',
      taxonomy: null,
      confidence: null,
      brand: { wikidata: null },
      websites: [],
    });

    expect(toOtherPlace(row)).toEqual({
      id: 'o1',
      position: { latitude: 45, longitude: 9 },
      tags: { name: 'Da Gianni', amenity: 'restaurant' },
      confidence: 0,
      isClosed: false,
    });
  });

  it('Given a brand that has no name, When the place is written, Then it is of a brand all the same', () => {
    expect(toOtherPlace(overtureRow('Uno', { brand: { wikidata: 'Q1' } }))?.tags['brand']).toBe('Q1');
  });

  it.each([
    { status: 'permanently_closed', isClosed: true },
    { status: 'temporarily_closed', isClosed: false },
    { status: 'open', isClosed: false },
    { status: null, isClosed: false },
  ])(
    'Given a place that is $status, When it is written, Then whether it is gone is $isClosed',
    ({ isClosed, status }) => {
      expect(toOtherPlace(overtureRow('Uno', { operating_status: status }))?.isClosed).toBe(isClosed);
    },
  );

  it.each([
    { broad: 'restaurant', narrow: 'pizza_restaurant', tags: { amenity: 'restaurant', cuisine: 'pizza' } },
    { broad: 'restaurant', narrow: 'doner_kebab_restaurant', tags: { amenity: 'fast_food', cuisine: 'doner_kebab' } },
    { broad: 'casual_eatery', narrow: 'sandwich_shop', tags: { amenity: 'fast_food' } },
    { broad: 'bar', narrow: 'wine_bar', tags: { amenity: 'bar' } },
    { broad: 'bar', narrow: 'irish_pub', tags: { amenity: 'pub' } },
    { broad: 'cafe', narrow: null, tags: { amenity: 'cafe' } },
    { broad: 'hotel', narrow: 'motel', tags: { tourism: 'motel' } },
    { broad: 'lodging', narrow: 'hostel', tags: { tourism: 'hostel' } },
    { broad: 'bed_and_breakfast', narrow: 'bed_and_breakfast', tags: { tourism: 'guest_house' } },
  ])(
    'Given a $narrow, which is a $broad, When it is written, Then it is what the map calls it',
    ({ broad, narrow, tags }) => {
      expect(toOtherPlace(kindOf(broad, narrow))?.tags).toEqual({ name: 'Da Gianni', ...tags });
    },
  );

  it.each([
    { what: 'a hairdresser', row: kindOf('hair_salon') },
    { what: 'a bar where one smokes', row: kindOf('bar', 'hookah_bar') },
    { what: 'something of no known kind', row: kindOf(null) },
    { what: 'a place without a name', row: overtureRow('Uno', { names: { primary: ' ' } }) },
    { what: 'a place with no names at all', row: overtureRow('Uno', { names: null }) },
    { what: 'a place without a position', row: overtureRow('Uno', { bbox: null }) },
    { what: 'a place without an id', row: { ...overtureRow('Uno'), id: undefined } },
  ])('Given $what, When it is read, Then it is left out', ({ row }) => {
    expect(toOtherPlace(row as OvertureRow)).toBeNull();
  });
});
