import { describe, expect, it } from 'vitest';
import { isPartOfName, isSameName, nameOf } from '../../src/helpers/name.helper.ts';

describe('nameOf', () => {
  it('Given a place, When its name is asked for, Then it is the one on the map, or nothing', () => {
    expect(nameOf({ tags: { name: 'Bar Uno', amenity: 'bar' } })).toBe('Bar Uno');
    expect(nameOf({ tags: { amenity: 'bar' } })).toBe('');
  });
});

describe('isSameName', () => {
  it.each([
    ['Osteria dell’Orsa', "OSTERIA DELL'ORSA", true],
    ['Vâgh iń Ufézzi', 'Vagh in Ufezzi', true],
    ['  Bar -  Centrale ', 'Bar Centrale', true],
    ['寿司', '寿司', true],
    ['寿司', '拉麺', false],
    ['Bar Centrale', 'Bar Centrale 2', false],
  ])('Given "%s" and "%s", When they are compared, Then the answer is %s', (one, other, expected) => {
    expect(isSameName(one, other)).toBe(expected);
  });
});

describe('isPartOfName', () => {
  it.each([
    ['MAMbo - Museo d’Arte Moderna', 'MAMbo', true],
    ['Casa Carducci', 'Giardino di Casa Carducci', true],
    ['Palazzo Fava', 'Palazzo Poggi', false],
    ['Museo della musica', 'Museo di musica', false],
    ['', 'Museo', false],
  ])('Given "%s" and "%s", When they are compared, Then the answer is %s', (one, other, expected) => {
    expect(isPartOfName(one, other)).toBe(expected);
    expect(isPartOfName(other, one)).toBe(expected);
  });
});
