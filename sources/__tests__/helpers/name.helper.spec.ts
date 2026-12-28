import { describe, expect, it } from 'vitest';
import { isSameName } from '../../src/helpers/name.helper.ts';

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
