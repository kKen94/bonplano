import { describe, expect, it } from 'vitest';
import { kmBetween } from '../../src/helpers/distance.helper.ts';
import { CENTER, north } from '../fixtures/city.fixture.ts';

describe('kmBetween', () => {
  it('Given a point, When it is compared with itself, Then they are at no distance', () => {
    expect(kmBetween(CENTER, CENTER)).toBe(0);
  });

  it('Given a point three kilometres north, When the distance is asked, Then it is three', () => {
    expect(kmBetween(CENTER, north(3))).toBeCloseTo(3, 6);
  });

  it('Given a hundredth of a degree east, When it is far from the equator, Then it is shorter than one north', () => {
    const east = { latitude: 60, longitude: 0.01 };

    // Along the parallel of Oslo a degree is half as long as along the equator.
    expect(kmBetween({ latitude: 60, longitude: 0 }, east)).toBeCloseTo(1.112 / 2, 6);
  });
});
