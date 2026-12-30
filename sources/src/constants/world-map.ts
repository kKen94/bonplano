import type { MapAhead } from '../models/map-ahead.model.ts';

/**
 * Where the map of the whole world is published for programs: one file, made again every week. The site of the map asks
 * programs not to take it from there.
 *
 * @see https://registry.opendata.aws/osm/
 */
export const WORLD_MAP = {
  bucket: 'https://osm-planet-us-west-2.s3.us-west-2.amazonaws.com/',
  /** It holds a folder for each year. */
  folder: 'planet/pbf/',
  /** The name of the file has the day it was made, without the century. */
  file: /\/planet-(\d\d)(\d\d)(\d\d)\.osm\.pbf$/,
} as const;

/** How much of the map is held at a time: more pieces and more blocks than these would only fill the memory. */
export const MAP_AHEAD: MapAhead = { bytes: 32 * 1024 * 1024, pieces: 12, blocks: 24 };

/**
 * How a piece of a file of open data is asked for: at once, since whoever publishes such files wants them to be read by
 * many programs at the same time, and again after some pauses. At less than half a megabyte a second something is wrong.
 */
export const PIECE = { patienceInSeconds: 90, minutesInAll: 15, pausesInSeconds: [0, 1, 10, 30] } as const;

/**
 * How the file of the map is made: one block after the other, each with a small head that says what it is and how long.
 *
 * @see https://wiki.openstreetmap.org/wiki/PBF_Format
 */
export const MAP_BLOCK = {
  /** How the head of a block of data begins: it is how a block is found in the middle of the file. */
  mark: '\n\u0007OSMData',
  data: 'OSMData',
  head: 'OSMHeader',
  /** The bytes before the head, which say how long it is. */
  lengthBytes: 4,
  /** No head is longer, and no block is once it is open. What says otherwise is broken. */
  longestHead: 64 * 1024,
  longestOpen: 32 * 1024 * 1024,
} as const;

/**
 * The keys of the fields that are read, in each of the messages that the map is made of: the number that a field has in
 * the format, times eight, and how it is written.
 */
export const MAP_KEYS = {
  head: { type: 10, bytes: 24 },
  blob: { plain: 10, packed: 26 },
  about: { needs: 34, has: 42 },
  block: { texts: 10, group: 18, step: 136, moment: 144, latitude: 152, longitude: 160 },
  group: { point: 10, points: 18, line: 26, group: 34 },
} as const;

/** The numbers of the fields of the elements, whatever way they are written. */
export const ELEMENT_FIELDS = {
  id: 1,
  keys: 2,
  values: 3,
  about: 4,
  points: { ids: 1, about: 5, latitudes: 8, longitudes: 9, tags: 10 },
  line: { points: 8 },
  group: { roles: 8, members: 9, kinds: 10 },
  /** When it was last changed, in what is written about an element or about many. */
  moment: 2,
  /** How many there are, counting the ones that nobody uses. */
  most: 16,
} as const;

/** A step of the map is so many billionths of a degree, and so many milliseconds, unless a block says otherwise. */
export const USUAL_STEPS = { degrees: 100, milliseconds: 1000 } as const;

/** What a map can need that whoever reads it knows, and how it has to be: a kind of elements after the other, by id. */
export const MAP_FEATURES = {
  known: ['OsmSchema-V0.6', 'DenseNodes'],
  sorted: 'Sort.Type_then_ID',
} as const;

/**
 * How the place where a kind of elements begins is looked for, in bytes: how near to it is enough, since from there one
 * reads on, and how many are asked to find a block. The longest ones are of three million.
 */
export const MAP_SEARCH = { near: 64 * 1024 * 1024, block: 8 * 1024 * 1024 } as const;

/** Of how many of its parts the position is looked for, to know where a building or a park is. */
export const PARTS_LOOKED_FOR = 4;

/** Among the parts of a group, the lines around it: the others are what is inside, or a point where to go in. */
export const LINES_AROUND: { readonly kind: number; readonly roles: readonly string[] } = {
  kind: 1,
  roles: ['', 'outer'],
};
