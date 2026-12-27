import { STREET_DETOUR, WALKING_SPEED } from '../constants.ts';
import type { Position } from '../models/position.model.ts';

const EARTH_RADIUS_IN_KILOMETRES = 6371;

/** How far two points are for somebody who walks: the straight line, made longer because streets are not straight. */
export function kilometresOnFoot(from: Position, to: Position): number {
  const [start, end] = [toRadians(from.latitude), toRadians(to.latitude)];
  const northwards = Math.sin((end - start) / 2);
  const eastwards = Math.sin(toRadians(to.longitude - from.longitude) / 2);
  const haversine = northwards ** 2 + Math.cos(start) * Math.cos(end) * eastwards ** 2;

  return 2 * EARTH_RADIUS_IN_KILOMETRES * Math.asin(Math.sqrt(haversine)) * STREET_DETOUR;
}

export function minutesOnFoot(kilometres: number): number {
  return Math.round((kilometres / WALKING_SPEED) * 60);
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
