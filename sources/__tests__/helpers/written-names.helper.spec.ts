import { describe, expect, it } from 'vitest';
import { writtenNames } from '../../src/helpers/written-names.helper.ts';
import type { MapPlace } from '../../src/models/map-place.model.ts';
import { onMap } from '../fixtures/city.fixture.ts';
import { mapWith } from '../fixtures/map.fixture.ts';

describe('writtenNames', () => {
  /** The ways to write the names of a place, or of those with these ids. */
  function waysOf(asked: Readonly<Record<string, MapPlace>>): readonly string[] {
    const { byFirstWord } = writtenNames(mapWith(asked), ['Ravenna']);

    return [...byFirstWord.values()]
      .flat()
      .filter(({ places, longer }) => [...places, ...longer].some(id => id in asked))
      .map(({ words }) => words.join(' '))
      .sort();
  }

  it.each([
    ['Osteria della Zabariona', ['della zabariona', 'osteria della zabariona', 'zabariona']],
    // "Orsa" alone is too short to be told from a word.
    ["Osteria dell'Orsa", ['dell orsa', 'osteria dell orsa']],
    ['Oltre', ['oltre']],
    // Nobody can tell which one it is.
    ['Osteria', []],
    ['Tamburini (Velocibò)', ['tamburini', 'tamburini velocibo']],
    ['Forno Brisa - Castiglione', ['forno brisa', 'forno brisa castiglione']],
    // The other two words are the city's.
    ['Caffè di Ravenna', ['caffe di ravenna']],
  ])('Given a place that the map calls "%s", When its names are listed, Then they are %o', (name, expected) => {
    expect(waysOf({ x1: onMap(name) })).toEqual(expected);
  });

  it('Given a place with other names, When they are listed, Then all of them are there', () => {
    const tags = { alt_name: 'Da Gigi;Gigino', 'name:en': 'The Tower', 'name:etymology': 'Luigi', phone: '051' };

    expect(waysOf({ x1: onMap('La Torre', tags) })).toEqual(['da gigi', 'gigino', 'la torre', 'the tower']);
  });

  it('Given two places with the same name, When they are listed, Then the name is of both', () => {
    const { byFirstWord } = writtenNames(mapWith({ x1: onMap('Da Vito'), x2: onMap('Da Vito') }), []);

    expect(byFirstWord.get('da')).toEqual([{ words: ['da', 'vito'], places: ['x1', 'x2'], longer: [] }]);
  });

  it('Given a name that others end with, When it is listed, Then who is called just so is told from them', () => {
    const map = mapWith({
      x1: onMap('Osteria della Zabariona'),
      x2: onMap('Della Zabariona', { alt_name: 'La Cantina della Zabariona' }),
      // Few places are a "cantina": the word is a part of the name, and yet a page can leave it out.
      x3: onMap('Cantina della Zabariona'),
    });
    const ways = [...writtenNames(map, []).byFirstWord.values()].flat();
    const who = new Map(ways.map(({ words, places, longer }) => [words.join(' '), { places, longer }]));

    expect(who.get('cantina della zabariona')).toEqual({ places: ['x3'], longer: ['x2'] });
    expect(who.get('della zabariona')).toEqual({ places: ['x2'], longer: ['x1', 'x3'] });
    expect(who.get('zabariona')).toEqual({ places: [], longer: ['x1', 'x2', 'x3'] });
  });

  it('Given names that begin with the same word, When they are listed, Then the longest is the first', () => {
    const { byFirstWord } = writtenNames(mapWith({ x1: onMap('Forno Brisa'), x2: onMap('Forno Brisa Centro') }), []);

    expect(byFirstWord.get('forno')?.map(({ words }) => words.length)).toEqual([3, 2]);
  });

  it('Given what many names begin with, When they are listed, Then it says that a name follows, if it is not a street', () => {
    const streets = Array.from({ length: 5 }, (_, index) => {
      return [`v${index}`, onMap(`Via Larga ${index}`, { 'addr:street': 'Via Larga' })] as const;
    });
    const { kinds, streets: names } = writtenNames(mapWith(Object.fromEntries(streets)), []);

    // "Il" is too short.
    expect([...kinds].sort()).toEqual(['caffe', 'osteria']);
    expect(names).toContain('larga');
  });
});
