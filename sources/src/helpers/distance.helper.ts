import type { Position } from 'core';
import { KM_PER_DEGREE } from '../constants/map.ts';

/** How far two points of a city are, as the crow flies. */
export function kmBetween(one: Position, other: Position): number {
  const latitudes = one.latitude - other.latitude;
  // The meridians get closer to one another away from the equator.
  const longitudes = (one.longitude - other.longitude) * Math.cos((one.latitude * Math.PI) / 180);

  return Math.hypot(latitudes, longitudes) * KM_PER_DEGREE;
}
