import { describe, expect, it } from 'vitest';
import { kilometresOnFoot, minutesOnFoot } from '../../src/helpers/distance.helper.ts';
import { away } from '../fixtures/evening.fixture.ts';

const PARIS = { latitude: 48.8566, longitude: 2.3522 };
const LONDON = { latitude: 51.5074, longitude: -0.1278 };

describe('kilometresOnFoot', () => {
  it('Given two cities 343.6 km apart, When they are measured, Then the streets make them three tenths farther', () => {
    expect(kilometresOnFoot(PARIS, LONDON)).toBeCloseTo(343.56 * 1.3, 0);
    expect(kilometresOnFoot(LONDON, PARIS)).toBeCloseTo(343.56 * 1.3, 0);
  });

  it('Given two places on the two sides of the 180th meridian, When they are measured, Then they are near', () => {
    // Two hundredths of a degree on the equator, where a degree is 111.195 km.
    const [west, east] = [
      { latitude: 0, longitude: 179.99 },
      { latitude: 0, longitude: -179.99 },
    ];

    expect(kilometresOnFoot(west, east)).toBeCloseTo(0.02 * 111.195 * 1.3, 3);
  });

  it('Given one place, When it is measured from itself, Then it is no distance', () => {
    expect(kilometresOnFoot(PARIS, PARIS)).toBe(0);
  });
});

describe('minutesOnFoot', () => {
  it.each([
    [4.5, 60],
    [2.25, 30],
    [0.04, 1],
    [0.03, 0],
  ])('Given %d km, When somebody walks them, Then it takes %d minutes', (kilometres, minutes) => {
    expect(minutesOnFoot(kilometres)).toBe(minutes);
  });

  it('Given the places of the tests, When somebody walks to one, Then it takes the minutes it says', () => {
    expect(minutesOnFoot(kilometresOnFoot(away(-10), away(21)))).toBe(31);
  });
});
