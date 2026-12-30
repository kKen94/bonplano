import { ELEMENT_FIELDS, LINES_AROUND, MAP_KEYS, PARTS_LOOKED_FOR } from '../constants/world-map.ts';
import type { MapBlock } from '../models/map-block.model.ts';
import type { MapShape } from '../models/map-element.model.ts';
import type { Span, Wire } from '../models/wire.model.ts';
import { textAt } from './map-block.helper.ts';
import { bitsOf, dayAt, fieldOf, isWanted, noteFields, roomForFields, tagsOf } from './map-tags.helper.ts';
import { numberAt } from './number-at.helper.ts';
import { readDeltas, readNumber, readSpan } from './wire.helper.ts';

/**
 * Reads the lines of a group, such as the walls of a building and the border of a park.
 *
 * @param isSought tells whether a line is a part of a place that is made of more of them.
 * @returns the lines that are places, and the ones that are sought. These have no tags when they are not places too.
 */
export function readLines(block: MapBlock, group: Span, isSought: (id: number) => boolean): readonly MapShape[] {
  return readShapes(block, group, MAP_KEYS.group.line, isSought, fields => {
    return spreadOut(readList(block.bytes, fieldOf(fields, ELEMENT_FIELDS.line.points)));
  });
}

/** Reads the groups of lines that are places, such as a castle with a courtyard. */
export function readLineGroups(block: MapBlock, group: Span): readonly MapShape[] {
  const { kinds, members, roles } = ELEMENT_FIELDS.group;

  return readShapes(
    block,
    group,
    MAP_KEYS.group.group,
    () => false,
    fields => {
      const roleOf = readPlain(block.bytes, fieldOf(fields, roles));
      const kindOf = readPlain(block.bytes, fieldOf(fields, kinds));

      return spreadOut(
        readList(block.bytes, fieldOf(fields, members)).filter((_, index) => {
          return (
            kindOf[index] === LINES_AROUND.kind && LINES_AROUND.roles.includes(textAt(block, numberAt(roleOf, index)))
          );
        }),
      );
    },
  );
}

/** Reads the elements of a kind that are places, or that are sought: `partsOf` tells what an element is made of. */
function readShapes(
  block: MapBlock,
  group: Span,
  kind: number,
  isSought: (id: number) => boolean,
  partsOf: (fields: Int32Array) => readonly number[],
): readonly MapShape[] {
  const wire: Wire = { bytes: block.bytes, at: group.from };
  const other: Wire = { bytes: block.bytes, at: 0 };
  const fields = roomForFields();
  const shapes: MapShape[] = [];

  while (wire.at < group.to) {
    const key = readNumber(wire);
    const { to } = readSpan(wire);

    if (key === kind) {
      noteFields(wire, to, fields);
      other.at = fieldOf(fields, ELEMENT_FIELDS.id).from;

      const id = readNumber(other);
      const isPlace = isWanted(sift(block, fields, wire, other));

      if (isPlace || isSought(id)) {
        const { bytes } = block;
        const keys = readPlain(bytes, fieldOf(fields, ELEMENT_FIELDS.keys));
        const values = readPlain(bytes, fieldOf(fields, ELEMENT_FIELDS.values));

        shapes.push({
          id,
          tags: isPlace
            ? tagsOf(
                block,
                keys.map((text, index) => [text, numberAt(values, index)] as const),
              )
            : {},
          date: dayAt(block, momentIn(bytes, fieldOf(fields, ELEMENT_FIELDS.about))),
          parts: partsOf(fields),
        });
      }
    }

    wire.at = to;
  }

  return shapes;
}

/** Puts together the bits of the tags of an element: the keys are in one list, and the values in another. */
function sift(block: MapBlock, fields: Int32Array, keys: Wire, values: Wire): number {
  const { from, to } = fieldOf(fields, ELEMENT_FIELDS.keys);
  let bits = 0;

  keys.at = from;
  values.at = fieldOf(fields, ELEMENT_FIELDS.values).from;

  while (keys.at < to) {
    bits |= bitsOf(block, readNumber(keys), readNumber(values));
  }

  return bits;
}

/** Reads when an element was last changed. */
function momentIn(bytes: Buffer, about: Span): number {
  const fields = roomForFields();

  noteFields({ bytes, at: about.from }, about.to, fields);

  return readNumber({ bytes, at: fieldOf(fields, ELEMENT_FIELDS.moment).from });
}

/** Reads a list of numbers that are written as they are. */
function readPlain(bytes: Buffer, { from, to }: Span): readonly number[] {
  const wire: Wire = { bytes, at: from };
  const numbers: number[] = [];

  while (wire.at < to) {
    numbers.push(readNumber(wire));
  }

  return numbers;
}

/** Reads a list of numbers that are written as how much each is more, or less, than the one before. */
function readList(bytes: Buffer, span: Span): readonly number[] {
  const room = new Float64Array(span.to - span.from);

  return Array.from(room.subarray(0, readDeltas(bytes, span, room)));
}

/** Takes a few of the parts of something, as far from one another as they can be. */
function spreadOut(parts: readonly number[]): readonly number[] {
  return parts.length <= PARTS_LOOKED_FOR
    ? parts
    : Array.from({ length: PARTS_LOOKED_FOR }, (_, index) => {
        return numberAt(parts, Math.floor((index * parts.length) / PARTS_LOOKED_FOR));
      });
}
