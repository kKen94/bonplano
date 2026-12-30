import { describe, expect, it } from 'vitest';
import { joinPlaces } from '../../src/helpers/join-places.helper.ts';
import type { OtherPlace } from '../../src/models/other-place.model.ts';
import type { WorldPlace } from '../../src/models/world-place.model.ts';
import { north, TODAY } from '../fixtures/city.fixture.ts';
import { otherPlace, worldPlace } from '../fixtures/world-place.fixture.ts';

const MONTH = '2026-12-16';
const BAR = { amenity: 'bar' };

/** The places that come out, each with whether both have it. */
function joined(onMap: readonly WorldPlace[], others: readonly OtherPlace[]): readonly (readonly [string, boolean])[] {
  return joinPlaces(onMap, others, MONTH).map(({ id, isConfirmed }) => [id, isConfirmed]);
}

describe('joinPlaces', () => {
  it('Given a place that both have, When they are joined, Then there is one, and it is confirmed', () => {
    expect(joined([worldPlace('Bar Uno')], [otherPlace('BAR ÙNO', BAR, { position: north(0.1) })])).toEqual([
      ['n-Bar Uno', true],
    ]);
  });

  it('Given what each knows of a place, When it is one, Then the map comes first, and the other says the rest', () => {
    const tags = { amenity: 'cafe', cuisine: 'coffee', opening_hours: '24/7' };
    const other = { ...BAR, cuisine: 'tea', brand: 'Uno', website: 'https://uno.example', 'addr:street': 'Via Roma' };
    const [place] = joinPlaces([worldPlace('Uno', tags)], [otherPlace('Uno', other)], MONTH);

    expect(place).toEqual({
      ...worldPlace('Uno', {
        ...tags,
        brand: 'Uno',
        website: 'https://uno.example',
        'addr:street': 'Via Roma',
      }),
      isConfirmed: true,
    });
  });

  it('Given an address and a site on the map, When the other has another one, Then they do not get mixed up', () => {
    const tags = { ...BAR, url: 'https://uno.example', 'addr:street': 'Via Roma', 'addr:housenumber': '7' };
    const other = { ...BAR, website: 'https://old.example', 'addr:street': 'Via Milano, 12' };

    expect(joinPlaces([worldPlace('Uno', tags)], [otherPlace('Uno', other)], MONTH)[0]?.tags).toEqual({
      name: 'Uno',
      ...tags,
    });
  });

  it.each([
    { one: 'Trattoria Da Gianni', other: 'Da Gianni', isSame: true },
    { one: 'Da Gianni', other: 'Gianni da Trattoria', isSame: true },
    { one: 'Bar Uno', other: 'Bar', isSame: false },
    { one: 'Bar', other: 'BAR', isSame: true },
    { one: 'Da Gianni', other: 'Da Mario', isSame: false },
    { one: '大快活', other: '大快活', isSame: true },
    { one: '!!', other: '??', isSame: false },
  ])(
    'Given "$one" and "$other", When they are in the same place, Then being one is $isSame',
    ({ isSame, one, other }) => {
      expect(joined([worldPlace(one)], [otherPlace(other)])).toEqual(
        isSame
          ? [[`n-${one}`, true]]
          : [
              [`n-${one}`, false],
              [`o-${other}`, false],
            ],
      );
    },
  );

  it('Given a place whose sign has two alphabets, When the other has one of them, Then they are the same place', () => {
    const tags = { ...BAR, 'name:en': 'Fairwood' };

    expect(joined([worldPlace('大快活', tags)], [otherPlace('Fairwood')])).toEqual([['n-大快活', true]]);
  });

  it('Given two bars of the same people, When they are two streets apart, Then they are two', () => {
    expect(joined([worldPlace('Bar Uno')], [otherPlace('Bar Uno', BAR, { position: north(0.16) })])).toEqual([
      ['n-Bar Uno', false],
      ['o-Bar Uno', false],
    ]);
  });

  it('Given a hotel and its restaurant, When they have the same name, Then they are two places', () => {
    expect(joined([worldPlace('Roma', { tourism: 'hotel' })], [otherPlace('Roma', { amenity: 'restaurant' })])).toEqual(
      [
        ['n-Roma', false],
        ['o-Roma', false],
      ],
    );
  });

  it('Given places that are not on the map, When the other is not sure of one or says it closed, Then only the rest are there', () => {
    const others = [
      otherPlace('Sure', BAR, { confidence: 0.99 }),
      otherPlace('Not sure', BAR, { confidence: 0.98 }),
      otherPlace('Gone', BAR, { isClosed: true }),
    ];

    expect(joinPlaces([], others, MONTH)).toEqual([
      { id: 'o-Sure', tags: { name: 'Sure', ...BAR }, position: north(0), date: MONTH, isConfirmed: false },
    ]);
  });

  it('Given a place that is there twice in one list, When it is joined, Then it is there once, and nobody confirms it', () => {
    const twice = [otherPlace('Uno', BAR, { id: 'o1', confidence: 0.99 }), otherPlace('Uno', BAR, { id: 'o2' })];

    expect(joined([], twice)).toEqual([['o2', false]]);
    expect(joined([worldPlace('Uno'), worldPlace('Uno', BAR, { id: 'n2' })], [])).toEqual([['n-Uno', false]]);
  });

  it('Given a place on the map, When all that is said elsewhere is that it closed, Then it is not there any more', () => {
    const closed = otherPlace('Uno', { ...BAR, website: 'https://uno.example' }, { id: 'o1', isClosed: true });

    expect(joined([worldPlace('Uno')], [closed])).toEqual([]);
    expect(joined([worldPlace('Uno')], [closed, otherPlace('Uno', BAR, { confidence: 0.4 })])).toEqual([
      ['n-Uno', true],
    ]);
  });

  it('Given a place that opened again, When what is known comes from who says that it is open, Then it is that', () => {
    const closed = otherPlace('Uno', { ...BAR, website: 'https://old.example' }, { isClosed: true });
    const open = otherPlace('Uno', { ...BAR, website: 'https://new.example' }, { confidence: 0.5 });

    expect(joinPlaces([worldPlace('Uno')], [closed, open], MONTH)[0]?.tags['website']).toBe('https://new.example');
  });

  it('Given the day of each thing, When they are joined, Then a place of the map keeps its own', () => {
    expect(joinPlaces([worldPlace('Uno')], [otherPlace('Uno')], MONTH)[0]?.date).toBe(TODAY);
  });
});
