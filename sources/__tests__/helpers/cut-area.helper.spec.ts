import { describe, expect, it } from 'vitest';
import { cutArea } from '../../src/helpers/cut-area.helper.ts';

const at = (latitude: number, longitude: number): { latitude: number; longitude: number } => ({ latitude, longitude });

describe('cutArea', () => {
  const bologna = at(44.5, 11.3);
  const ravenna = at(44.4, 12.2);
  const oslo = at(59.9, 10.7);

  it('Given a part of the world with few places, When it is cut, Then it stays whole', () => {
    expect([...cutArea('1', [bologna, oslo], { places: 2, deepest: 9 })]).toEqual([['1', [bologna, oslo]]]);
  });

  it('Given a part without places, When it is cut, Then there is no file for it', () => {
    expect([...cutArea('1', [])]).toEqual([]);
  });

  it('Given too many places in a part, When it is cut, Then each is in one of its parts, and none is too full', () => {
    const cut = cutArea('1', [bologna, oslo, ravenna], { places: 2, deepest: 9 });

    expect(Object.fromEntries(cut)).toEqual({ '10': [oslo], '12': [bologna, ravenna] });
  });

  it('Given many places in the same square, When it is cut, Then it stops where a part would be too small', () => {
    expect([...cutArea('1', [bologna, bologna, bologna], { places: 2, deepest: 3 })]).toEqual([
      ['120', [bologna, bologna, bologna]],
    ]);
  });
});
