import { GEM_TAGS } from './map.ts';

/** What a place of the base can be, by the tags of the map: a hidden gem, a bed, or where people go in the evening. */
export const BASE_TAGS = {
  amenity: `${GEM_TAGS.amenity}|cinema|nightclub|theatre`,
  shop: GEM_TAGS.shop,
  tourism: `${GEM_TAGS.tourism}|apartment|guest_house|hostel|hotel|motel`,
  leisure: GEM_TAGS.leisure,
  historic: GEM_TAGS.historic,
} as const;

/** The tag without which nobody could say where to go. */
export const NAME_TAG = 'name';

/** The name for who does not read the letters of the place. */
export const ENGLISH_NAME_TAG = 'name:en';

/** The tags that can have the site of a place, the most precise first. */
export const SITE_TAGS = ['website', 'contact:website', 'url'] as const;

/** The tags that are kept of each place, beside the ones that say what it is. */
export const KEPT_TAGS = [
  NAME_TAG,
  ENGLISH_NAME_TAG,
  ...SITE_TAGS,
  'addr:street',
  'addr:housenumber',
  'brand',
  'brand:wikidata',
  'cuisine',
  'opening_hours',
] as const;

/** What the map calls a place where people sleep. */
export const BED = /^(?:apartment|guest_house|hostel|hotel|motel)$/;

/** How many decimals a position is written with: the last one is a metre. */
export const POSITION_DECIMALS = 5;

/** How many of the things that wait on the disk are read at a time. */
export const LINES_AT_ONCE = 10_000;

/**
 * How the places of the world are put aside until both sources have been read: in one pile for each part of the world,
 * which is halved so many times, and on the disk each time that so many characters are waiting. At the edges a pile has
 * also the places of the next one that are this near, in degrees: the same place can be on both sides, for two sources.
 */
export const PILES = { depth: 7, characters: 128 * 1024 * 1024, edge: 0.005 } as const;

/**
 * When two sources speak of the same place: its name is the same, or all the words of one are in the other and are not
 * this few letters, and it is this near. Another place with the same name was there less than once in a hundred.
 */
export const SAME_ELSEWHERE = { km: 0.15, letters: 4 } as const;

/**
 * When a name is the one of a chain, also where nobody marked it: when it is marked this many times in the world, and at
 * least this part of the times that it is there, or when so many places have it within a city. "Roma" is marked too, now
 * and then, and it is the name of thousands of places. With four in a city instead of five, Bologna lost a bakery with
 * four shops that its guides praise.
 */
export const CHAIN_NAMES = { marks: 3, share: 0.2, near: 5, nearKm: 15 } as const;

/**
 * How the base is cut into files: a part of the world is halved again until it has no more places than this. Whoever
 * looks at a city downloads some of them. It stops at a depth where a part is a few steps wide.
 */
export const BASE_FILES = { places: 4000, deepest: 20 } as const;

/** What the base says of each place, in this order. What nobody knows is null. */
export const BASE_FIELDS = [
  'id',
  'name',
  'english',
  'latitude',
  'longitude',
  'kinds',
  'cuisine',
  'address',
  'site',
  'hours',
  'date',
  'isConfirmed',
] as const;

/** The file that lists the others, with how many places each has. */
export const BASE_INDEX = 'index.json';

/** After how many more places of the map whoever waits is told that the work goes on. */
export const TELL_EVERY = 1_000_000;
