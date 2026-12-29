import type { Position } from 'core';

/** An area that a city is in, as the map knows it. */
export interface Area {
  /** What the ISO calls a part of a country, as "IT-45". Null when it has no name for it. */
  readonly code: string | null;
  /** Two for the country, up to seven for its parts. Null for what is not a part of the state, such as a time zone. */
  readonly level: number | null;
  readonly names: readonly string[];
  readonly timeZone: string | null;
  /** As "it", or as "fr - nl" where they speak more than one. */
  readonly language: string | null;
}

/** What the map knows of a city and of what is around it. */
export interface Surroundings {
  readonly position: Position;
  /** The smallest first. */
  readonly areas: readonly Area[];
  /** When its restaurants are open, each as the map writes it. */
  readonly hours: readonly string[];
}
