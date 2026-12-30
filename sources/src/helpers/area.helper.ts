import type { Position } from 'core';

/**
 * Tells in which part of the world a point is. The world is halved from west to east and from north to south, so it is
 * four parts, called 0 to 3 as one reads them; each of them is halved again, and its number is added to the name.
 *
 * @param depth how many times the world is halved.
 */
export function areaOf({ latitude, longitude }: Position, depth: number): string {
  const parts = 2 ** depth;
  const column = within(Math.floor(((longitude + 180) / 360) * parts), parts);
  const row = within(Math.floor(((90 - latitude) / 180) * parts), parts);
  let name = '';

  for (let half = parts / 2; half >= 1; half /= 2) {
    name += (Math.floor(row / half) % 2) * 2 + (Math.floor(column / half) % 2);
  }

  return name;
}

/**
 * Tells in which parts of the world a point is, or almost: right beyond the edge of a part there is another.
 *
 * @param edge how far beyond the edge counts, in degrees.
 */
export function areasNear({ latitude, longitude }: Position, depth: number, edge: number): readonly string[] {
  const [first = '', second = '', ...others] = [
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ].map(([north = 0, east = 0]) => {
    return areaOf({ latitude: latitude + north * edge, longitude: longitude + east * edge }, depth);
  });

  // When two opposite corners are in the same part, so is all that is between them.
  return first === second ? [first] : [...new Set([first, second, ...others])];
}

/** The two poles, and the line where a day begins, are in the last part and not in one more. */
function within(index: number, parts: number): number {
  return Math.max(0, Math.min(index, parts - 1));
}

/** The point of a part of the world that is the nearest to another: the same one, when it is inside. */
export function nearestIn(area: string, { latitude, longitude }: Position): Position {
  let [north, west, height, width] = [90, -180, 180, 360];

  for (const part of area) {
    height /= 2;
    width /= 2;
    north -= part >= '2' ? height : 0;
    west += part === '1' || part === '3' ? width : 0;
  }

  return {
    latitude: Math.min(north, Math.max(latitude, north - height)),
    longitude: Math.max(west, Math.min(longitude, west + width)),
  };
}
