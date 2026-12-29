import type { MapPlace } from '../../src/models/map-place.model.ts';
import { onMap } from './city.fixture.ts';

/** A city where many places are an "osteria della" something, or a "caffè", as in a real one. */
export function mapWith(places: Readonly<Record<string, MapPlace>>): ReadonlyMap<string, MapPlace> {
  const others = ['Luna', 'Rosa', 'Stella', 'Fonte', 'Vigna'].flatMap((name, index) => [
    [`o${index}`, onMap(`Osteria della ${name}`)] as const,
    [`c${index}`, onMap(`Caffè ${name}`)] as const,
    [`n${index}0`, onMap(`Il Nonno ${name}`)] as const,
  ]);

  return new Map([...others, ...Object.entries(places)]);
}
