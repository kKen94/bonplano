import { lettersOf } from 'core';
import { BED, ENGLISH_NAME_TAG, NAME_TAG, SAME_ELSEWHERE, SITE_TAGS } from '../constants/base.ts';
import { OVERTURE, SURE_ALONE } from '../constants/overture.ts';
import type { BasePlace } from '../models/base-place.model.ts';
import type { KnownPlace, PlaceLook } from '../models/known-place.model.ts';
import type { OtherPlace } from '../models/other-place.model.ts';
import type { WorldPlace } from '../models/world-place.model.ts';
import { kmBetween } from './distance.helper.ts';
import { createGrid } from './grid.helper.ts';
import { withoutTwins } from './twins.helper.ts';

/**
 * Puts together the places of a part of the world that the map has and the ones of somebody else.
 *
 * What the map says comes first, since anybody can look at it and correct it. Of the places that it does not have only
 * the surest are there.
 *
 * @param date the day of what the others say.
 * @returns the places, without the ones that closed and without the ones that a source has twice.
 */
export function joinPlaces(
  onMap: readonly WorldPlace[],
  others: readonly OtherPlace[],
  date: string,
): readonly BasePlace[] {
  const grid = createGrid<KnownPlace>(SAME_ELSEWHERE.km);
  const known: KnownPlace[] = [];
  const add = (place: WorldPlace): void => {
    const its = { place, look: lookOf(place), said: [] };

    known.push(its);
    grid.add(place.position, its);
  };

  for (const place of withoutTwins(new Map(onMap.map(place => [place.id, place])), new Set()).values()) {
    add(place);
  }

  // The surest first: of the ones that are not on the map, the next with the same name are the same place again.
  for (const other of [...others].sort((a, b) => b.confidence - a.confidence)) {
    const { confidence, id, isClosed, position, tags } = other;
    const its = lookOf(other);
    const same = grid.near(position).find(({ look }) => isSamePlace(look, its));

    if (same !== undefined) {
      same.said.push(other);
    } else if (confidence >= SURE_ALONE && !isClosed) {
      add({ id, position, tags, date });
    }
  }

  return known.filter(({ said }) => said.length === 0 || said.some(({ isClosed }) => !isClosed)).map(toBasePlace);
}

/** What the map does not say of a place is what the others do. Its site can be there under more than one tag. */
function toBasePlace({ place, said }: KnownPlace): BasePlace {
  const { tags } = place;
  const more = said.find(({ isClosed }) => !isClosed)?.tags ?? {};
  const { brand, cuisine, website, 'addr:street': street } = more;
  const missing = {
    ...(brand === undefined ? {} : { brand }),
    ...(cuisine === undefined ? {} : { cuisine }),
    ...(website === undefined || SITE_TAGS.some(tag => tag in tags) ? {} : { website }),
    ...(street === undefined ? {} : { 'addr:street': street }),
  };

  return {
    ...place,
    tags: { ...missing, ...tags },
    isConfirmed: said.length > 0 && !place.id.startsWith(OVERTURE.letter),
  };
}

/** Tells whether two sources speak of the same place: a hotel and its restaurant often have the same name. */
function isSamePlace(one: PlaceLook, other: PlaceLook): boolean {
  return (
    one.isBed === other.isBed &&
    kmBetween(one.position, other.position) <= SAME_ELSEWHERE.km &&
    one.names.some(name => other.names.some(otherName => isSameWay(name, otherName)))
  );
}

/** Tells whether two names are the same, or one is a part of the other as "Da Gianni" and "Trattoria Da Gianni". */
function isSameWay(one: readonly string[], other: readonly string[]): boolean {
  const [fewer, more] = one.length <= other.length ? [one, other] : [other, one];
  const isEnough = fewer.length === more.length || fewer.join('').length >= SAME_ELSEWHERE.letters;

  return isEnough && fewer.every(word => more.includes(word));
}

/** People of two countries write two names on the map: the one that is on the sign, and one that visitors can read. */
function lookOf({ position, tags }: Pick<WorldPlace, 'position' | 'tags'>): PlaceLook {
  const names = [tags[NAME_TAG], tags[ENGLISH_NAME_TAG]].map(name => lettersOf(name ?? '')).filter(name => name !== '');

  return { position, names: names.map(name => name.split(' ')), isBed: BED.test(tags['tourism'] ?? '') };
}
