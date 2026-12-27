import type { EveningOffer } from '../../src/models/evening-offer.model.ts';
import type { MealKind } from '../../src/models/place.model.ts';
import type { Position } from '../../src/models/position.model.ts';
import { away, bar, charge, concert, dinner, offer, rate, stay } from './evening.fixture.ts';

const DINNER_KINDS: readonly MealKind[] = ['restaurant', 'pizza', 'street-food'];

/** Numbers from 0 to 1 that look random, and are the same every time for the same seed (mulberry32). */
export function numbersFrom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** A place at most half an hour or so from the middle of the city, or a little too far to walk. */
export function aroundTheCity(between: (least: number, most: number) => number): Position {
  return { ...away(between(-25, 25)), longitude: 9 + between(-20, 20) / 1000 };
}

/**
 * A city with places of any quality and price, some too far to walk, and events at any time of the evening.
 *
 * @param size how many places of each kind there are, at least and at most.
 */
export function madeUpCity(seed: number, size: readonly [number, number] = [2, 5]): EveningOffer {
  const next = numbersFrom(seed);
  const between = (least: number, most: number): number => least + Math.floor(next() * (most - least + 1));
  const position = (): Position => aroundTheCity(between);
  const many = <Place>(make: (id: string) => Place): Place[] =>
    Array.from({ length: between(...size) }, (_, index) => make(String(index)));
  const tax = charge({ rates: [rate({ upTo: 40, fixed: 3 }), rate({ share: 0.1, atMost: 7 })] });

  return offer({
    stays: many(id =>
      stay(`stay-${id}`, { position: position(), quality: between(0, 100), price: between(50, 160), charges: [tax] }),
    ),
    dinners: many(id =>
      dinner(`dinner-${id}`, {
        position: position(),
        quality: between(0, 100),
        price: between(8, 45),
        kind: DINNER_KINDS[between(0, 2)] ?? 'restaurant',
      }),
    ),
    bars: many(id => bar(`bar-${id}`, { position: position(), quality: between(0, 100), price: between(4, 25) })),
    events: many(id => {
      const from = 1020 + 15 * between(0, 24);

      return concert(`concert-${id}`, {
        position: position(),
        quality: between(0, 100),
        price: between(0, 30),
        time: { from, to: from + 90 },
      });
    }),
  });
}
