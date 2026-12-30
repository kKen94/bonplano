import { NAME_TAG } from '../constants/base.ts';
import { MAP_KEYS, USUAL_STEPS } from '../constants/world-map.ts';
import type { MapBlock, TagSieve } from '../models/map-block.model.ts';
import type { Span, Wire } from '../models/wire.model.ts';
import { numberAt } from './number-at.helper.ts';
import { readNumber, readSpan, skipField } from './wire.helper.ts';

/** Prepares what to look for: a name, and any of some tags, each with the values it can have as "bar|cafe". */
export function sieveOf(tags: Readonly<Record<string, string>>): TagSieve {
  const keys = new Map([[NAME_TAG, 1]]);
  const values = new Map<string, number>();

  for (const [index, [key, wanted]] of Object.entries(tags).entries()) {
    const bit = 2 << index;

    keys.set(key, bit);

    for (const value of wanted.split('|')) {
      values.set(value, (values.get(value) ?? 0) | bit);
    }
  }

  return { keys, values };
}

/**
 * Opens a block of the map: finds which of its texts matter, and where its elements are.
 *
 * @param bytes the block, already unpacked.
 */
export function openBlock(bytes: Buffer, sieve: TagSieve): MapBlock {
  const wire: Wire = { bytes, at: 0 };
  const groups: Span[] = [];
  let texts = new Int32Array(0);
  let { degrees, milliseconds }: Pick<MapBlock, 'degrees' | 'milliseconds'> = USUAL_STEPS;

  while (wire.at < bytes.length) {
    const key = readNumber(wire);

    if (key === MAP_KEYS.block.texts) {
      texts = findTexts(wire);
    } else if (key === MAP_KEYS.block.group) {
      groups.push(skipField(wire, key));
    } else if (key === MAP_KEYS.block.step) {
      degrees = readNumber(wire);
    } else if (key === MAP_KEYS.block.moment) {
      milliseconds = readNumber(wire);
    } else if (key === MAP_KEYS.block.latitude || key === MAP_KEYS.block.longitude) {
      refuseShift(readNumber(wire));
    } else {
      skipField(wire, key);
    }
  }

  return { bytes, texts, ...sift(bytes, texts, sieve), groups, degrees, milliseconds };
}

/** Reads the text that has a number in a block. */
export function textAt({ bytes, texts }: Pick<MapBlock, 'bytes' | 'texts'>, index: number): string {
  return bytes.toString('utf8', texts[index * 2], texts[index * 2 + 1]);
}

/** The key of the first element of a group, which says what kind they all are: points, lines or groups of lines. */
export function kindOf({ bytes }: Pick<MapBlock, 'bytes'>, { from }: Span): number {
  return readNumber({ bytes, at: from });
}

/** Finds where each of the texts of a block is, and leaves the wire after them. */
function findTexts(wire: Wire): Int32Array<ArrayBuffer> {
  const { to } = readSpan(wire);
  const ends: number[] = [];

  while (wire.at < to) {
    const text = skipField(wire, readNumber(wire));

    ends.push(text.from, text.to);
  }

  return Int32Array.from(ends);
}

/** Gives each text the bits it has as a key and as a value: the elements have the numbers of the texts, not the texts. */
function sift(bytes: Buffer, texts: Int32Array, sieve: TagSieve): Pick<MapBlock, 'keys' | 'values'> {
  const count = texts.length / 2;
  const keys = new Int32Array(count);
  const values = new Int32Array(count);
  const longest = Math.max(...[...sieve.keys.keys(), ...sieve.values.keys()].map(({ length }) => length));

  for (let index = 0; index < count; index += 1) {
    const from = numberAt(texts, index * 2);
    const to = numberAt(texts, index * 2 + 1);

    // Most texts are names, longer than anything that is looked for.
    if (to - from <= longest) {
      const text = bytes.toString('latin1', from, to);

      keys[index] = sieve.keys.get(text) ?? 0;
      values[index] = sieve.values.get(text) ?? 0;
    }
  }

  return { keys, values };
}

/** A block can count its degrees from a point of its own. The map of the world never does, and this program cannot. */
function refuseShift(degrees: number): void {
  if (degrees !== 0) {
    throw new Error('A block of the map counts its degrees from a point of its own.');
  }
}
