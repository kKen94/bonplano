import { ELEMENT_FIELDS, MAP_KEYS } from '../constants/world-map.ts';
import type { MapBlock } from '../models/map-block.model.ts';
import type { MapPoint, TaggedPoint } from '../models/map-element.model.ts';
import type { PointRoom } from '../models/point-room.model.ts';
import type { SoughtPoints } from '../models/sought-points.model.ts';
import type { Span, Wire } from '../models/wire.model.ts';
import { bitsOf, dayAt, fieldOf, isWanted, noteFields, roomForFields, tagsOf } from './map-tags.helper.ts';
import { numberAt } from './number-at.helper.ts';
import { indexIn } from './sorted.helper.ts';
import { readDeltas, readNumber, skipField } from './wire.helper.ts';

/**
 * Prepares to read the points of the map, all of them, in the order of the file, which is the one of their ids.
 *
 * @param sought the points that the lines are made of, in the same order: where each is gets written in it.
 * @returns what reads the points of a group, and gives the ones that are places.
 */
export function createPointReader(sought: SoughtPoints): (block: MapBlock, group: Span) => readonly MapPoint[] {
  const fields = roomForFields();
  let room = roomFor(0);
  let last = 0;
  let next = 0;

  return (block, group) => {
    const { bytes, degrees } = block;
    const points = findPoints(bytes, group);

    noteFields({ bytes, at: points.from }, points.to, fields);
    room = roomLike(room, fieldOf(fields, ELEMENT_FIELDS.points.ids));

    const count = fill(room, bytes, fields);

    if (count === null || (count > 0 && numberAt(room.ids, 0) <= last)) {
      throw new Error(`The points of the map are not whole, or not in order, after the one with the id ${last}.`);
    }

    last = room.ids[count - 1] ?? last;
    next = locate(sought, next, { room, count, degrees });

    return findPlaces(block, fieldOf(fields, ELEMENT_FIELDS.points.tags)).map(({ index, tags }) => {
      return {
        id: numberAt(room.ids, index),
        tags: tagsOf(block, tags),
        date: dayAt(block, numberAt(room.moments, index)),
        position: {
          latitude: toDegrees(numberAt(room.latitudes, index), degrees),
          longitude: toDegrees(numberAt(room.longitudes, index), degrees),
        },
      };
    });
  };
}

/** Finds the points of a group, which are written all together: the first list of each thing, then of another. */
function findPoints(bytes: Buffer, { from, to }: Span): Span {
  const wire: Wire = { bytes, at: from };
  const key = readNumber(wire);
  const points = skipField(wire, key);

  if (key !== MAP_KEYS.group.points || points.to !== to) {
    throw new Error('The map has a group of points that is written in a way that this program cannot read.');
  }

  return points;
}

/** The same room when it is enough for the points whose ids take these bytes: none takes less than one. */
function roomLike(room: PointRoom, { from, to }: Span): PointRoom {
  return room.ids.length < to - from ? roomFor(to - from) : room;
}

/** Reads the numbers of the points of a group. Null when some of the points have more of them than others. */
function fill({ ids, latitudes, longitudes, moments }: PointRoom, bytes: Buffer, fields: Int32Array): number | null {
  const { points } = ELEMENT_FIELDS;
  const about = roomForFields();
  const { from, to } = fieldOf(fields, points.about);
  const count = readDeltas(bytes, fieldOf(fields, points.ids), ids);

  noteFields({ bytes, at: from }, to, about);

  const others = [
    readDeltas(bytes, fieldOf(fields, points.latitudes), latitudes),
    readDeltas(bytes, fieldOf(fields, points.longitudes), longitudes),
    readDeltas(bytes, fieldOf(about, ELEMENT_FIELDS.moment), moments),
  ];

  return others.every(other => other === count) ? count : null;
}

function roomFor(points: number): PointRoom {
  return {
    ids: new Float64Array(points),
    latitudes: new Float64Array(points),
    longitudes: new Float64Array(points),
    moments: new Float64Array(points),
  };
}

/** From the steps of a block, each so many billionths of a degree, to degrees. */
function toDegrees(steps: number, degrees: number): number {
  return (steps * degrees) / 1e9;
}

/**
 * Writes where the points of a group are, among the ones that are sought.
 *
 * @param next the first of them that has not gone by yet.
 * @returns the first one that comes after this group.
 */
function locate(
  { ids, latitudes, longitudes }: SoughtPoints,
  next: number,
  { count, degrees, room }: { readonly room: PointRoom; readonly count: number; readonly degrees: number },
): number {
  const last = room.ids[count - 1] ?? 0;
  let at = next;

  // After the last one that is sought there is none, and none is not before anything.
  for (; numberAt(ids, at) <= last; at += 1) {
    const index = indexIn(room.ids, numberAt(ids, at), count);

    if (index >= 0) {
      latitudes[at] = toDegrees(numberAt(room.latitudes, index), degrees);
      longitudes[at] = toDegrees(numberAt(room.longitudes, index), degrees);
    }
  }

  return at;
}

/** Finds the points of a group that are places, by the numbers of their tags: the ones of each point end with a zero. */
function findPlaces(block: MapBlock, { from, to }: Span): readonly TaggedPoint[] {
  const wire: Wire = { bytes: block.bytes, at: from };
  const places: TaggedPoint[] = [];
  let index = 0;
  let bits = 0;
  let first = from;

  while (wire.at < to) {
    const key = readNumber(wire);

    if (key !== 0) {
      bits |= bitsOf(block, key, readNumber(wire));
    } else {
      if (isWanted(bits)) {
        places.push({ index, tags: readTags(block.bytes, first) });
      }

      index += 1;
      bits = 0;
      first = wire.at;
    }
  }

  return places;
}

/** Reads the numbers of the tags of a point again, now that somebody needs them. */
function readTags(bytes: Buffer, from: number): TaggedPoint['tags'] {
  const wire: Wire = { bytes, at: from };
  const tags: (readonly [number, number])[] = [];

  for (let key = readNumber(wire); key !== 0; key = readNumber(wire)) {
    tags.push([key, readNumber(wire)]);
  }

  return tags;
}
