import { describe, expect, it } from 'vitest';
import { createChainFinder } from '../../src/helpers/chains.helper.ts';
import type { WorldPlace } from '../../src/models/world-place.model.ts';
import { north } from '../fixtures/city.fixture.ts';
import { worldPlace } from '../fixtures/world-place.fixture.ts';

const CAFE = { amenity: 'cafe' };

/** So many places with the same name, each so many kilometres from the one before. */
function many(
  name: string,
  count: number,
  kmApart: number,
  tags: Readonly<Record<string, string>> = CAFE,
): WorldPlace[] {
  return Array.from({ length: count }, (_, index) => {
    return worldPlace(name, tags, { id: `${name}-${index}`, position: north(index * kmApart) });
  });
}

/** The names that are left when the chains are taken away, once all these places of the world have been seen. */
function namesLeft(places: readonly WorldPlace[], world: readonly WorldPlace[] = []): string[] {
  const chains = createChainFinder();

  [...world, ...places].forEach(chains.learn);

  return [...new Set(chains.withoutChains(places).map(({ tags }) => tags['name'] ?? ''))];
}

describe('createChainFinder', () => {
  it('Given a place with the mark of a chain, When the chains go, Then it goes, whatever it is', () => {
    const marked = [
      worldPlace('Uno', { ...CAFE, brand: 'Uno' }),
      worldPlace('Due', { tourism: 'hotel', 'brand:wikidata': 'Q1' }),
      worldPlace('Tre', { leisure: 'park', brand: 'Tre' }),
    ];

    expect(namesLeft([...marked, worldPlace('Quattro')])).toEqual(['Quattro']);
  });

  it('Given a place that nobody marked, When its name is marked all over the world, Then it goes too', () => {
    const world = many('Star Coffee', 3, 1000, { ...CAFE, brand: 'Star Coffee' });

    expect(namesLeft([worldPlace('STAR coffee', CAFE), worldPlace('Bar Uno')], world)).toEqual(['Bar Uno']);
    expect(namesLeft([worldPlace('STAR coffee', CAFE)], world.slice(1))).toEqual(['STAR coffee']);
  });

  it('Given a name that is always marked, When a place that was never seen has it, Then the name is enough', () => {
    const chains = createChainFinder();

    many('Star Coffee', 3, 1000, { ...CAFE, brand: 'Star Coffee' }).forEach(chains.learn);

    expect(chains.withoutChains([worldPlace('Star Coffee', CAFE), worldPlace('Bar Uno')])).toHaveLength(1);
  });

  it('Given a common name that somebody marked now and then, When the chains go, Then the others with it stay', () => {
    const world = [...many('Roma', 3, 1000, { ...CAFE, brand: 'Roma' }), ...many('Roma', 13, 1000)];

    // With the one that is asked about, three of seventeen are marked, and then three of fifteen: a fifth.
    expect(namesLeft([worldPlace('Roma', CAFE)], world)).toEqual(['Roma']);
    expect(namesLeft([worldPlace('Roma', CAFE)], world.slice(0, -2))).toEqual([]);
  });

  it('Given many places with the same name in a city, When the chains go, Then they go, and four do not', () => {
    expect(namesLeft([...many('Piada', 5, 3), ...many('Forno', 4, 3)])).toEqual(['Forno']);
  });

  it('Given many places with the same name, When they are in many towns, Then they are not a chain', () => {
    const inTown = many('Bar Sport', 4, 0.1);
    const outOfTown = worldPlace('Bar Sport', CAFE, { id: 'n5', position: north(16) });

    expect(namesLeft(many('Bar Sport', 5, 10))).toEqual(['Bar Sport']);
    expect(createChainFinder().withoutChains([...inTown, outOfTown])).toHaveLength(5);
  });

  it('Given many churches with the same name, When the chains go, Then the churches stay, and count for nobody', () => {
    const places = [...many('San Carlo', 6, 0.5, { amenity: 'place_of_worship' }), worldPlace('San Carlo', CAFE)];

    expect(createChainFinder().withoutChains(places)).toEqual(places);
  });

  it('Given shops and beds, When there are many with the same name, Then they are chains like the others', () => {
    const places = [...many('Dolce', 5, 1, { shop: 'pastry' }), ...many('Dormi', 5, 1, { tourism: 'hotel' })];

    expect(namesLeft(places)).toEqual([]);
  });
});
