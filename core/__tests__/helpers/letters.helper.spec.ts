import { describe, expect, it } from 'vitest';
import { lettersOf } from '../../src/helpers/letters.helper.ts';

describe('lettersOf', () => {
  it.each([
    ['Osteria dell’Orsa', 'osteria dell orsa'],
    ['Vâgh iń Ufézzi', 'vagh in ufezzi'],
    ['  Bar -  Centrale 2 ', 'bar centrale 2'],
    ['Łódź', 'lodz'],
    ['Tromsø', 'tromso'],
    ['İstanbul', 'istanbul'],
    ['Große Straße', 'grosse strasse'],
    ['Þórshöfn', 'thorshofn'],
    ['寿司', '寿司'],
    ['…', ''],
  ])('Given "%s", When it is written in the plainest way, Then it is "%s"', (name, expected) => {
    expect(lettersOf(name)).toBe(expected);
  });
});
