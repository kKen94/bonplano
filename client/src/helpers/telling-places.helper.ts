import type { TripPlace } from 'core';

/** The places that tell what a plan is like. Every trip has breakfasts: they say little, unless there is nothing else. */
export function tellingPlaces(places: readonly TripPlace[]): readonly TripPlace[] {
  const others = places.filter(({ type }) => type !== 'breakfast');

  return others.length > 0 ? others : places;
}
