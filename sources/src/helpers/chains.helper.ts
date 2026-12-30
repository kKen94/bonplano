import { lettersOf } from 'core';
import { BED, CHAIN_NAMES } from '../constants/base.ts';
import { CHAIN_TAGS, EATERY } from '../constants/map.ts';
import type { ChainFinder } from '../models/chain-finder.model.ts';
import type { WorldPlace } from '../models/world-place.model.ts';
import { kmBetween } from './distance.helper.ts';
import { createGrid } from './grid.helper.ts';
import { nameOf } from './name.helper.ts';

/**
 * Learns the names of the chains from the places of the world, and then tells which places are part of one.
 *
 * Many of them have a mark. The ones that nobody marked have the name of others that are, or are many in one city.
 */
export function createChainFinder(): ChainFinder {
  const marked = new Map<string, number>();
  const unmarked = new Map<string, number>();
  const isOfChain = (name: string): boolean => {
    const marks = marked.get(name) ?? 0;
    const all = marks + (unmarked.get(name) ?? 0);

    return marks >= CHAIN_NAMES.marks && marks >= all * CHAIN_NAMES.share;
  };

  return {
    learn: place => {
      if (hasBill(place)) {
        const names = isMarked(place) ? marked : unmarked;
        const name = lettersOf(nameOf(place));

        names.set(name, (names.get(name) ?? 0) + 1);
      }
    },
    withoutChains: places => {
      const isRepeated = findRepeated(places.filter(hasBill));

      return places.filter(place => {
        return !isMarked(place) && !(hasBill(place) && (isOfChain(lettersOf(nameOf(place))) || isRepeated(place)));
      });
    },
  };
}

/** Finds the places that have many others with the same name around them. */
function findRepeated(places: readonly WorldPlace[]): (place: WorldPlace) => boolean {
  const byName = Map.groupBy(places, place => lettersOf(nameOf(place)));
  const repeated = new Set<string>();

  for (const namesakes of byName.values()) {
    if (namesakes.length >= CHAIN_NAMES.near) {
      const grid = createGrid<WorldPlace>(CHAIN_NAMES.nearKm);

      namesakes.forEach(place => {
        grid.add(place.position, place);
      });

      for (const { id, position } of namesakes) {
        const near = grid.near(position).filter(other => kmBetween(position, other.position) <= CHAIN_NAMES.nearKm);

        if (near.length >= CHAIN_NAMES.near) {
          repeated.add(id);
        }
      }
    }
  }

  return ({ id }) => repeated.has(id);
}

function isMarked({ tags }: Pick<WorldPlace, 'tags'>): boolean {
  return CHAIN_TAGS.some(tag => tag in tags);
}

/** Tells whether one pays there: many churches have the same name, and are not a chain. */
function hasBill({ tags }: Pick<WorldPlace, 'tags'>): boolean {
  return 'shop' in tags || EATERY.test(tags['amenity'] ?? '') || BED.test(tags['tourism'] ?? '');
}
