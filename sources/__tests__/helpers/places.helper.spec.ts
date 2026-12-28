import { describe, expect, it } from 'vitest';
import { listPlaces } from '../../src/helpers/places.helper.ts';
import type { NotedPlace } from '../../src/models/evidence.model.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';
import {
  CENTER,
  evidence,
  facts,
  mapOf,
  north,
  noted,
  onMap,
  recommended,
  spend,
  TODAY,
} from '../fixtures/city.fixture.ts';

const MEAL = { restaurant: recommended({ spend: spend(30) }) };
const FOUND_CLOSED = { people: 2, last: '2026-12-26' };

/** What becomes of one place, noted by hand, with what the map says of it. */
function listOne(
  place: NotedPlace,
  map: ReadonlyMap<string, MapPlace> = mapOf([place]),
): ReturnType<typeof listPlaces> {
  return listPlaces(evidence([place]), map, new Map([['n9', FOUND_CLOSED]]), facts(), TODAY);
}

describe('listPlaces', () => {
  it('Given a place on the map, When it is listed, Then the map says where it is and when it opens', () => {
    const tags = { 'addr:street': 'Via Roma', 'addr:housenumber': '3/a', opening_hours: 'Tu-Su 19:00-23:00' };
    const { found, problems } = listOne(noted(1, MEAL), new Map([['n1', onMap('Place 1', tags)]]));

    expect(found).toMatchObject([
      {
        id: 'n1',
        name: 'Place 1',
        address: 'Via Roma 3/a',
        website: null,
        position: CENTER,
        hours: { text: 'Tu-Su 19:00-23:00', url: 'https://www.openstreetmap.org/node/1', date: '2026-05-01' },
        foundClosed: null,
        uses: [{ type: 'meal' }],
      },
    ]);
    expect(problems).toEqual([]);
  });

  it('Given a place that somebody found closed, When it is listed, Then it is there all the same, and it says so', () => {
    expect(listOne(noted(9, MEAL)).found).toMatchObject([{ id: 'n9', foundClosed: FOUND_CLOSED }]);
  });

  it('Given a place that says its own hours, When it is listed, Then they count more than the map', () => {
    const hours = { text: 'Mo-Su 12:00-15:00', url: 'https://a-place.example', date: TODAY };
    const place = noted(1, MEAL, { hours, website: 'https://a-place.example' });
    const map = new Map([['n1', onMap('Place 1', { opening_hours: 'Tu-Su 19:00-23:00' })]]);

    expect(listOne(place, map).found).toMatchObject([{ hours, website: 'https://a-place.example' }]);
  });

  it('Given a place that is not on the map, When it is listed, Then it is where somebody wrote it is', () => {
    const where = { address: 'Via Nuova 1', position: north(1) };

    expect(listOne(noted(1, MEAL, { id: 'new-place', where }), new Map())).toMatchObject({
      found: [{ id: 'new-place', ...where, hours: null }],
      problems: [],
    });
  });

  it.each([
    [{ 'addr:street': 'Via Roma' }, 'Via Roma'],
    [{ 'addr:housenumber': '3' }, null],
  ])('Given a map that only has %j, When a place is listed, Then its address is %s', (tags, address) => {
    expect(listOne(noted(1, MEAL), new Map([['n1', onMap('Place 1', tags)]])).found).toMatchObject([{ address }]);
  });

  it('Given hours that nobody can read, When a place is listed, Then it is as if they were not there', () => {
    const map = new Map([['n1', onMap('Place 1', { opening_hours: 'sunset-sunrise' })]]);

    expect(listOne(noted(1, MEAL), map)).toMatchObject({
      found: [{ id: 'n1', hours: null }],
      problems: ['Place 1: nobody can read its hours, "sunset-sunrise"'],
    });
  });

  it.each([
    ['is not on the map any more', new Map<string, MapPlace>(), 'it is not on the map any more'],
    ['closed', new Map([['n1', onMap('Place 1', { 'disused:amenity': 'restaurant' })]]), 'the map says it is closed'],
    ['has another name now', new Map([['n1', onMap('Sushi 1')]]), 'the map calls it "Sushi 1" now'],
    ['lost its name', new Map([['n1', { ...onMap(''), tags: {} }]]), 'the map calls it "" now'],
  ])('Given a place that %s, When it is listed, Then somebody has to look at it first', (_, map, problem) => {
    expect(listOne(noted(1, MEAL), map)).toEqual({ found: [], problems: [`Place 1: ${problem}`] });
  });

  it.each([
    ['another name', 'The Place, since 1950', 'the place since 1950'],
    ['no name', null, undefined],
  ])(
    'Given a place that was always on the map with %s, When it is listed, Then nothing changed',
    (_, nameOnMap, name) => {
      const map = new Map([['n1', { ...onMap(''), tags: name === undefined ? {} : { name } }]]);

      expect(listOne(noted(1, MEAL, { nameOnMap }), map)).toMatchObject({ found: [{ name: 'Place 1' }], problems: [] });
    },
  );

  it('Given a place that had no name on the map, When somebody else opens there, Then somebody has to look at it', () => {
    const map = new Map([['n1', onMap('Sushi 1')]]);

    expect(listOne(noted(1, MEAL, { nameOnMap: null }), map)).toEqual({
      found: [],
      problems: ['Place 1: the map calls it "Sushi 1" now'],
    });
  });

  it('Given a place that nobody recommends and that closed, When it is looked for, Then nobody has to know', () => {
    const place = noted(1, { restaurant: { voices: [], spend: spend(30) } });

    expect(listOne(place, new Map())).toEqual({ found: [], problems: [] });
  });
});
