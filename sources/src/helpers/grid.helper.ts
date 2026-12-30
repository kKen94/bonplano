import { KM_PER_DEGREE } from '../constants/map.ts';
import type { Grid } from '../models/grid.model.ts';

/**
 * Keeps things by where they are, to find the ones near a point without looking at all of them.
 *
 * @param km how far the things to find can be.
 */
export function createGrid<Thing>(km: number): Grid<Thing> {
  const cells = new Map<string, Thing[]>();
  const rowOf = (latitude: number): number => Math.floor((latitude * KM_PER_DEGREE) / km);
  // Each row has cells of its own: away from the equator a degree is less kilometres wide.
  const columnOf = (longitude: number, row: number): number => {
    return Math.floor((longitude * KM_PER_DEGREE * Math.cos((row * km * Math.PI) / KM_PER_DEGREE / 180)) / km);
  };

  return {
    add: ({ latitude, longitude }, thing) => {
      const row = rowOf(latitude);
      const cell = `${row},${columnOf(longitude, row)}`;
      const things = cells.get(cell);

      if (things === undefined) {
        cells.set(cell, [thing]);
      } else {
        things.push(thing);
      }
    },
    near: ({ latitude, longitude }) => {
      const middle = rowOf(latitude);

      return [middle - 1, middle, middle + 1].flatMap(row => {
        const column = columnOf(longitude, row);

        return [column - 1, column, column + 1].flatMap(next => cells.get(`${row},${next}`) ?? []);
      });
    },
  };
}
