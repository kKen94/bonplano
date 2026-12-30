import { describe, expect, it } from 'vitest';
import { KM_PER_DEGREE } from '../../src/constants/map.ts';
import { kmBetween } from '../../src/helpers/distance.helper.ts';
import { createGrid } from '../../src/helpers/grid.helper.ts';

describe('createGrid', () => {
  it.each([{ latitude: 0 }, { latitude: 44.5 }, { latitude: -78.2 }, { latitude: 89.9 }])(
    'Given points all around one at $latitude degrees, When the near ones are looked for, Then none is missing',
    ({ latitude }) => {
      const grid = createGrid<number>(0.15);
      const center = { latitude, longitude: 11.3 };
      const around = Array.from({ length: 400 }, (_, index) => {
        const [km, angle] = [(index % 20) / 50, index];
        const width = KM_PER_DEGREE * Math.cos((latitude * Math.PI) / 180);

        return {
          latitude: latitude + (km * Math.sin(angle)) / KM_PER_DEGREE,
          longitude: 11.3 + (km * Math.cos(angle)) / width,
        };
      });

      around.forEach((position, index) => {
        grid.add(position, index);
      });

      const near = grid.near(center);
      const expected = around.flatMap((position, index) => (kmBetween(center, position) <= 0.15 ? [index] : []));

      expect(expected.length).toBeGreaterThan(100);
      expect(near).toEqual(expect.arrayContaining(expected));
      expect(new Set(near).size).toBe(near.length);
    },
  );

  it('Given something in another town, When the near ones are looked for, Then it is not there', () => {
    const grid = createGrid<string>(0.15);

    grid.add({ latitude: 44.4, longitude: 12.2 }, 'Ravenna');

    expect(grid.near({ latitude: 44.5, longitude: 11.3 })).toEqual([]);
  });
});
