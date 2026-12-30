import { describe, expect, it } from 'vitest';
import { readBaseFile, toBaseFile, toListed } from '../../src/helpers/base-file.helper.ts';
import { TODAY } from '../fixtures/city.fixture.ts';
import { basePlace, listedPlace } from '../fixtures/world-place.fixture.ts';

describe('toListed', () => {
  it('Given a place with all that is known of it, When it is listed, Then it is as the files have it', () => {
    const tags = {
      amenity: 'restaurant',
      cuisine: 'regional',
      'addr:street': 'Via Roma',
      'addr:housenumber': '7',
      'contact:website': 'https://da-gianni.example',
      opening_hours: 'Mo-Sa 19:00-23:00',
    };
    const place = basePlace('Da Gianni', tags, {
      position: { latitude: 44.493812345, longitude: 11.342999 },
      isConfirmed: true,
    });

    expect(toListed(place)).toEqual({
      id: 'n-Da Gianni',
      name: 'Da Gianni',
      english: null,
      latitude: 44.49381,
      longitude: 11.343,
      kinds: 'restaurant',
      cuisine: 'regional',
      address: 'Via Roma 7',
      site: 'https://da-gianni.example',
      hours: 'Mo-Sa 19:00-23:00',
      date: TODAY,
      isConfirmed: true,
    });
  });

  it('Given a place of which only the name is known, When it is listed, Then what nobody knows is null', () => {
    expect(toListed(basePlace('Bar Uno'))).toEqual(listedPlace('Bar Uno'));
  });

  it('Given a place that is two things, and one that the base does not look for, When listed, Then the two are there', () => {
    const castle = basePlace('Castello', { tourism: 'museum', historic: 'castle', amenity: 'parking' });

    expect(toListed(castle).kinds).toBe('museum;castle');
  });

  it.each([
    { name: '大快活', english: 'Fairwood', shown: 'Fairwood', why: 'not in Latin letters' },
    { name: 'Trattoria', english: 'Tavern', shown: null, why: 'in Latin letters already' },
    { name: '大快活', english: '大快活', shown: null, why: 'the same as the English one' },
  ])('Given a name that is $why, When it is listed, Then the English one is $shown', ({ english, name, shown }) => {
    expect(toListed(basePlace(name, { amenity: 'bar', 'name:en': english })).english).toBe(shown);
  });
});

describe('readBaseFile', () => {
  it('Given the places of a file, When it is written and then read, Then they are the same', () => {
    const places = [listedPlace('Bar "Uno"', { hours: '24/7', isConfirmed: true }), listedPlace('Bar\nDue')];

    expect(readBaseFile(toBaseFile(places))).toEqual(places);
  });

  it('Given a file that does not say where its places are, When it is read, Then it is not a file of the base', () => {
    expect(() => readBaseFile('{"fields": ["id", "name"], "places": [["n1", "Bar Uno"]]}')).toThrow('only: id, name.');
  });

  it('Given a file, When it is written, Then each place is on a line, so that two months can be compared', () => {
    const lines = toBaseFile([listedPlace('Bar Uno'), listedPlace('Bar Due')]).split('\n');

    expect(lines.slice(2)).toEqual([
      '["n-Bar Uno","Bar Uno",null,45,9,"bar",null,null,null,null,"2026-12-27",false],',
      '["n-Bar Due","Bar Due",null,45,9,"bar",null,null,null,null,"2026-12-27",false]',
      ']}',
      '',
    ]);
  });
});
