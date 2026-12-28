import type { StayKind } from 'core';
import { describe, expect, it } from 'vitest';
import { listStays } from '../../src/helpers/stays.helper.ts';
import type { Listing } from '../../src/models/listing.model.ts';
import { CENTER, facts, north } from '../fixtures/city.fixture.ts';
import { listing, listings, TABLE_DATE } from '../fixtures/listing.fixture.ts';

/** A hundred beds like many others: they say what is usual, and are not the ones a test looks at. */
const USUAL = listings(100, 'usual', () => ({ licence: '' }));

function idsOf(beds: readonly Listing[]): string[] {
  return listStays(beds, facts(), TABLE_DATE).map(({ id }) => id);
}

describe('listStays', () => {
  it('Given a good bed, When the beds are listed, Then it has all that a plan needs', () => {
    expect(listStays([...USUAL, listing('flat')], facts(), TABLE_DATE)).toEqual([
      {
        id: 'flat',
        url: 'https://beds.example/flat',
        area: 'Centre',
        position: CENTER,
        kind: 'home',
        sleeps: 2,
        minNights: 1,
        price: 100,
        quality: 50,
        rating: 4.8,
        reviews: 100,
      },
    ]);
  });

  it('Given no bed at all, When the beds are listed, Then there is none', () => {
    expect(listStays([], facts(), TABLE_DATE)).toEqual([]);
  });

  it.each([
    ['ten reviews', { reviews: 10 }, true],
    ['nine reviews', { reviews: 9 }, false],
    ['a last review a year before the list', { lastReview: '2025-09-19' }, true],
    ['a last review a year and a day before', { lastReview: '2025-09-18' }, false],
    ['no review that says its day', { lastReview: '' }, false],
    ['no licence', { licence: '' }, false],
    ['three nights at least', { minNights: 3 }, true],
    ['four nights at least', { minNights: 4 }, false],
    ['its door seven kilometres away', { position: north(6.99) }, true],
    ['its door further than that', { position: north(7.01) }, false],
    ['a price for a whole week', { nights: 7 }, true],
    ['a price for eight nights', { nights: 8 }, false],
    // Among a hundred at 100 it is all of its own: three times as much is the most.
    ['almost three times the usual price', { price: 290 }, true],
    ['more than three times the usual price', { price: 310 }, false],
  ])('Given a bed with %s (%j), When the beds are listed, Then whether it is there is %s', (_, changes, expected) => {
    expect(idsOf([...USUAL, listing('flat', changes)])).toEqual(expected ? ['flat'] : []);
  });

  it('Given a price asked for the week of a fair, When it is listed, Then it is brought back to a usual night', () => {
    // Doubled for everybody, from the Monday to the Thursday of a week of October.
    const fair = listings(30, 'fair', index => {
      return { licence: '', price: 200, from: index % 2 === 0 ? '2026-10-05' : '2026-10-08' };
    });
    const beds = listStays(
      [...USUAL, ...fair, listing('flat', { price: 210, from: '2026-10-08' })],
      facts(),
      TABLE_DATE,
    );

    // 31 prices count for 31 / 36 of what they say: 210 divided by 2 to that power is 115.6.
    expect(beds.map(({ price }) => price)).toEqual([116]);
  });

  it('Given a price asked for many nights, When it is listed, Then it is the one of a short stay', () => {
    const long = listings(30, 'long', index => ({ licence: '', price: 80, nights: 4 + (index % 3) }));
    const beds = listStays([...USUAL, ...long, listing('flat', { price: 80, nights: 6 })], facts(), TABLE_DATE);

    // The discount is of a fifth, and 31 prices count for 31 / 36 of what they say: 80 divided by 0.825 is 97.
    expect(beds.map(({ price }) => price)).toEqual([97]);
  });

  it('Given a long stay during a fair, When it is listed, Then both are taken away', () => {
    const fair = listings(100, 'fair', () => ({ licence: '', price: 200, from: '2026-10-06' }));
    const long = listings(100, 'long', () => ({ licence: '', price: 80, nights: 5 }));
    const flat = listing('flat', { price: 160, from: '2026-10-06', nights: 5 });
    const [bed] = listStays([...USUAL, ...USUAL, ...fair, ...long, flat], facts(), TABLE_DATE);

    // Twice as much for the fair and a fifth less for the nights: it is one more like the usual ones, at 100.
    expect(Math.abs((bed?.price ?? 0) - 100)).toBeLessThan(6);
  });

  it.each([
    ['for four', { sleeps: 4 }],
    ['in a dear district', { area: 'Hills' }],
  ])(
    'Given a bed %s that costs twice as much, like the others, When beds are compared, Then it is not dear',
    (_, kind) => {
      const alike = listings(100, 'alike', () => ({ licence: '', price: 200, ...kind }));
      const beds = [listing('dear', { price: 130 }), listing('usual', { price: 200, ...kind })];
      const quality = new Map(
        listStays([...USUAL, ...alike, ...beds], facts(), TABLE_DATE).map(stay => [stay.id, stay.quality]),
      );

      expect([quality.get('usual'), quality.get('dear')]).toEqual([75, 25]);
    },
  );

  it('Given prices asked for a weekend, When they are listed, Then they are brought back too', () => {
    const party = listings(30, 'party', index => {
      return { licence: '', price: 200, from: index % 2 === 0 ? '2026-09-25' : '2026-09-26' };
    });
    const beds = [listing('saturday', { price: 200, from: '2026-09-26' }), listing('sunday', { from: '2026-09-27' })];

    expect(listStays([...USUAL, ...party, ...beds], facts(), TABLE_DATE).map(({ id, price }) => [id, price])).toEqual([
      ['sunday', 100],
      ['saturday', Math.round(200 / 2 ** (31 / 36))],
    ]);
  });

  it.each<StayKind>(['hotel', 'guesthouse', 'room'])(
    'Given a bed that is a %s, When beds are compared, Then it is with the others like it',
    kind => {
      const alike = listings(100, 'alike', () => ({ kind, licence: '', price: 50 }));
      const beds = [listing('flat', { price: 70 }), listing('other', { kind, price: 70 })];
      const quality = new Map(
        listStays([...USUAL, ...alike, ...beds], facts(), TABLE_DATE).map(stay => [stay.id, stay.quality]),
      );

      // The same price is a bargain for a flat, and dear where the others ask for less.
      expect([quality.get('flat'), quality.get('other')]).toEqual([75, 25]);
    },
  );

  it('Given a perfect rating from a few, When beds are compared, Then many that say almost as much are worth more', () => {
    const beds = [
      ...listings(20, 'fair', () => ({ rating: 4.5 })),
      listing('few', { rating: 5, reviews: 10 }),
      listing('many', { rating: 4.9, reviews: 300 }),
    ];
    const quality = new Map(listStays([...USUAL, ...beds], facts(), TABLE_DATE).map(stay => [stay.id, stay.quality]));

    expect(quality.get('many')).toBeGreaterThan(quality.get('few') ?? 100);
    expect(quality.get('few')).toBeGreaterThan(quality.get('fair-0') ?? 100);
  });

  it('Given two beds that people like as much, When they are compared, Then the cheaper one is worth more', () => {
    const beds = [listing('dear', { price: 140 }), listing('cheap', { price: 80 }), listing('usual')];
    const quality = new Map(listStays([...USUAL, ...beds], facts(), TABLE_DATE).map(stay => [stay.id, stay.quality]));

    expect([quality.get('dear'), quality.get('usual'), quality.get('cheap')]).toEqual([17, 50, 83]);
  });

  it('Given the bed that people like most, When another costs half as much, Then it is still the better one', () => {
    const beds = [
      ...listings(18, 'fair', () => ({ rating: 4.5 })),
      listing('best', { rating: 4.95, reviews: 300 }),
      listing('bargain', { rating: 4.5, price: 50 }),
    ];
    const quality = new Map(listStays([...USUAL, ...beds], facts(), TABLE_DATE).map(stay => [stay.id, stay.quality]));

    expect(quality.get('best')).toBeGreaterThan(quality.get('bargain') ?? 100);
    expect(quality.get('bargain')).toBeGreaterThan(quality.get('fair-0') ?? 100);
  });

  it('Given many beds, When they are listed, Then there are the best eight of every ten that cost alike', () => {
    // A hundred beds from 51 to 150: at each price, the ones that end in 0 and 1 are the ones people like least.
    const beds = listings(100, 'bed', index => ({ price: 51 + index, rating: index % 10 < 2 ? 4 : 4.8 }));
    const kept = new Set(idsOf(beds));

    expect(kept.size).toBe(80);
    expect(beds.filter(({ id }) => !kept.has(id)).map(({ rating }) => rating)).toEqual(Array(20).fill(4));
  });

  it('Given beds for every group, When they are listed, Then the few large ones are not lost among the small', () => {
    const large = [3, 4, 5, 6, 7, 12].map(sleeps => listing(`for-${sleeps.toString()}`, { sleeps }));
    const kept = idsOf([...listings(200, 'for-two', index => ({ price: 80 + (index % 40) })), ...large]);

    expect(kept).toEqual(expect.arrayContaining(large.map(({ id }) => id)));
    expect(kept).toHaveLength(86);
  });

  it('Given beds of every kind, When they are listed, Then the few hotels are not lost among the many homes', () => {
    const hotels = listings(6, 'hotel', index => ({ kind: 'hotel', price: 90 + index, rating: 4 }));
    const kept = idsOf([...listings(200, 'home', index => ({ price: 80 + (index % 40) })), ...hotels]);

    expect(kept).toEqual(expect.arrayContaining(hotels.map(({ id }) => id)));
    expect(kept).toHaveLength(86);
  });

  it('Given a bed for one, When the beds are listed, Then it is there too', () => {
    expect(idsOf([...USUAL, listing('single', { sleeps: 1 })])).toEqual(['single']);
  });
});
