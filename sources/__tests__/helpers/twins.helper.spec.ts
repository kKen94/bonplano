import { describe, expect, it } from 'vitest';
import { withoutTwins } from '../../src/helpers/twins.helper.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';
import { north, onMap } from '../fixtures/city.fixture.ts';

const NOBODY: ReadonlySet<string> = new Set();

function at(km: number, name: string, tags: Readonly<Record<string, string>> = { amenity: 'bar' }): MapPlace {
  return { ...onMap(name, tags), position: north(km) };
}

const idsOf = (places: readonly MapPlace[], shown = NOBODY): string[] => [
  ...withoutTwins(new Map(places.map((place, index) => [`n${index}`, place])), shown).keys(),
];

describe('withoutTwins', () => {
  it('Given a place that is there twice, When the list is made, Then one stays', () => {
    expect(idsOf([at(0, 'Bar Uno'), at(0.03, 'BAR ÙNO'), at(0, 'Bar Due')])).toEqual(['n0', 'n2']);
  });

  it('Given two bars of the same people in two streets, When the list is made, Then both stay', () => {
    expect(idsOf([at(0, 'Bar Uno'), at(0.06, 'Bar Uno')])).toEqual(['n0', 'n1']);
  });

  it('Given a church, a bar and a shop that are called like it, When the list is made, Then the church is not one of them', () => {
    const church = at(0, 'San Carlo', { amenity: 'place_of_worship' });
    const tower = at(0, 'San Carlo', { historic: 'tower' });
    const shop = at(0.01, 'San Carlo', { shop: 'pastry' });

    expect(idsOf([church, at(0.01, 'San Carlo'), shop, tower])).toEqual(['n0', 'n1']);
  });

  it('Given the same place with and without an address, When one stays, Then it is the one that says where it is', () => {
    expect(idsOf([at(0, 'Bar Uno'), at(0, 'Bar Uno', { amenity: 'bar', 'addr:street': 'Via Roma' })])).toEqual(['n1']);
  });

  it('Given a place that the app proposes, When the map has it twice, Then it stays, and never two of them go', () => {
    const places = [
      at(0, 'Bar Uno', { amenity: 'bar', 'addr:street': 'Via Roma' }),
      at(0, 'Bar Uno'),
      at(0, 'Bar Uno'),
    ];

    expect(idsOf(places, new Set(['n1']))).toEqual(['n1']);
    expect(idsOf(places, new Set(['n1', 'n2']))).toEqual(['n1', 'n2']);
  });

  it('Given a place without a name, When the list is made, Then it is not mistaken for another', () => {
    const nameless = { ...at(0, ''), tags: { leisure: 'park' } };

    expect(idsOf([nameless, at(1, 'Bar Uno')])).toEqual(['n0', 'n1']);
  });
});
