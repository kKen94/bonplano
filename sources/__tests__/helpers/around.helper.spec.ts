import { describe, expect, it } from 'vitest';
import { listAround, whatCanBeGem } from '../../src/helpers/around.helper.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';
import { north, onMap } from '../fixtures/city.fixture.ts';

describe('whatCanBeGem', () => {
  it.each([
    ['of a chain', { name: 'Pizza Ovunque', amenity: 'restaurant', brand: 'Pizza Ovunque' }],
    ['of a chain that an encyclopedia knows', { name: 'Caffè', amenity: 'cafe', 'brand:wikidata': 'Q37158' }],
    ['that closed', { name: 'Da Gino', amenity: 'restaurant', 'disused:shop': 'yes' }],
    ['that somebody left out, whatever its capitals are', { name: 'IL VECCHIO FORNO', amenity: 'restaurant' }],
  ])('Given a place %s, When people look for what to report, Then it is not there', (_, { name, ...tags }) => {
    const map = new Map([
      ['n1', onMap(name, tags)],
      ['n2', onMap('Bar Uno', { amenity: 'bar' })],
      ['n3', { ...onMap(''), tags: { amenity: 'bar' } }],
    ]);

    expect([...whatCanBeGem(map, [{ name: 'Il vecchio forno', why: 'a chain' }]).keys()]).toEqual(['n2', 'n3']);
  });
});

describe('listAround', () => {
  function at(km: number, name: string, tags: Readonly<Record<string, string>> = {}): MapPlace {
    return { ...onMap(name, tags), position: north(km) };
  }

  it('Given places with and without an address, When they are listed, Then each says where it is, as well as it can', () => {
    const around = new Map([
      ['n1', at(0, 'Bar Uno', { 'addr:street': 'Via Roma', 'addr:housenumber': '3' })],
      ['n2', at(0.1, 'Bar Due')],
      ['n3', at(0.3, 'Bar Tre', { 'addr:street': 'Via Milano' })],
      ['n4', at(1, 'Bar Quattro')],
      ['n5', { ...at(1, ''), tags: { amenity: 'bar' } }],
    ]);

    expect(listAround(around, [])).toEqual([
      { id: 'n1', name: 'Bar Uno', address: 'Via Roma 3', near: null },
      { id: 'n2', name: 'Bar Due', address: null, near: 'Via Roma' },
      { id: 'n3', name: 'Bar Tre', address: 'Via Milano', near: null },
      { id: 'n4', name: 'Bar Quattro', address: null, near: null },
    ]);
  });

  it('Given a place that the map has twice, When they are listed, Then there is one to pick', () => {
    const around = new Map([
      ['n1', at(0, 'Bar Uno', { amenity: 'bar' })],
      ['n2', at(0, 'Bar Uno', { amenity: 'cafe' })],
    ]);

    expect(listAround(around, []).map(({ id }) => id)).toEqual(['n1']);
  });

  it('Given a place of the app that is not among them, When they are listed, Then it can be reported too', () => {
    const around = new Map([['n1', at(0, 'Bar Uno', { 'addr:street': 'Via Roma' })]]);
    const listed = [
      { id: 'n1', name: 'Bar Uno, since 1950', address: 'Via Roma 1' },
      { id: 'a-place-of-ours', name: 'Bar Nostro', address: 'Via Nuova 1' },
    ];

    // The name that the app shows is the one that people have just read.
    expect(listAround(around, listed)).toEqual([
      { id: 'n1', name: 'Bar Uno, since 1950', address: 'Via Roma 1', near: null },
      { id: 'a-place-of-ours', name: 'Bar Nostro', address: 'Via Nuova 1', near: null },
    ]);
  });
});
