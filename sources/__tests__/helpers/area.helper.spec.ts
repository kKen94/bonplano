import { describe, expect, it } from 'vitest';
import { areaOf, areasNear, nearestIn } from '../../src/helpers/area.helper.ts';

const at = (latitude: number, longitude: number): { latitude: number; longitude: number } => ({ latitude, longitude });

describe('areaOf', () => {
  it.each([
    { where: 'Vancouver', position: at(49.3, -123.1), area: '0' },
    { where: 'Bologna', position: at(44.5, 11.3), area: '1' },
    { where: 'Santiago', position: at(-33.4, -70.7), area: '2' },
    { where: 'Auckland', position: at(-36.8, 174.8), area: '3' },
  ])('Given $where, When the world is halved once, Then it is in the part $area', ({ area, position }) => {
    expect(areaOf(position, 1)).toBe(area);
  });

  it('Given a place, When the world is halved more times, Then the name of each part begins with the one before', () => {
    const names = [1, 2, 3, 4].map(depth => areaOf(at(44.5, 11.3), depth));

    // From 45 to 90 east and from 0 to 45 north is the last part of the second one, and Bologna is west of it.
    expect(names).toEqual(['1', '12', '120', '1200']);
  });

  it.each([
    { where: 'the North Pole', position: at(90, 0), area: '10' },
    { where: 'the South Pole', position: at(-90, 0), area: '32' },
    { where: 'the end of the last day', position: at(0, 180), area: '31' },
    { where: 'the beginning of it', position: at(0, -180), area: '20' },
  ])('Given $where, When its part is looked for, Then it is in one like everybody', ({ area, position }) => {
    expect(areaOf(position, 2)).toBe(area);
  });
});

describe('areasNear', () => {
  it('Given a place far from the edges, When its parts are looked for, Then there is one', () => {
    expect(areasNear(at(44.5, 11.3), 1, 0.01)).toEqual(['1']);
  });

  it('Given a place in Greenwich, When its parts are looked for, Then there is the one beyond the meridian too', () => {
    expect([...areasNear(at(51.5, 0.001), 1, 0.01)].sort()).toEqual(['0', '1']);
  });

  it('Given a place where four parts meet, When they are looked for, Then all of them are there, once', () => {
    expect([...areasNear(at(0, 0), 1, 0.01)].sort()).toEqual(['0', '1', '2', '3']);
  });
});

describe('nearestIn', () => {
  it('Given a point inside a part, When the nearest one of the part is looked for, Then it is the same', () => {
    expect(nearestIn('1', at(44.5, 11.3))).toEqual(at(44.5, 11.3));
    expect(nearestIn('', at(44.5, 11.3))).toEqual(at(44.5, 11.3));
  });

  it.each([
    { area: '0', nearest: at(44.5, 0) },
    { area: '3', nearest: at(0, 11.3) },
    { area: '2', nearest: at(0, 0) },
    { area: '13', nearest: at(44.5, 90) },
    { area: '10', nearest: at(45, 11.3) },
  ])(
    'Given Bologna and the part $area, When the nearest point is looked for, Then it is on its edge',
    ({ area, nearest }) => {
      expect(nearestIn(area, at(44.5, 11.3))).toEqual(nearest);
    },
  );
});
