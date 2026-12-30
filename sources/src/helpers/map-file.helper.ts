import { promisify } from 'node:util';
import { inflate } from 'node:zlib';
import { MAP_AHEAD, MAP_BLOCK, MAP_KEYS } from '../constants/world-map.ts';
import type { MapAhead } from '../models/map-ahead.model.ts';
import type { PackedBlock } from '../models/packed-block.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import type { Wire } from '../models/wire.model.ts';
import { ahead } from './ahead.helper.ts';
import { readNumber, readSpan, skipField } from './wire.helper.ts';

/**
 * Reads the blocks of a part of the map, in their order, opened: it goes on asking for the next pieces of the file while
 * the ones before are read, and never holds more than some of them.
 *
 * @param from where a block begins.
 * @param to where another one does, or where the file ends.
 * @param holds how much of it is held at a time.
 * @throws when a block is broken, or when the last one is not whole: half a map is worse than none.
 */
export async function* readBlocks(
  file: RemoteFile,
  from: number,
  to: number,
  holds: MapAhead = MAP_AHEAD,
): AsyncGenerator<Buffer> {
  yield* ahead(cutBlocks(file, from, to, holds), holds.blocks, ({ data }) => unpack(data));
}

/** Finds a whole block in some bytes, from where it begins. Null when it goes on after them. */
export function cutBlock(bytes: Buffer, at: number): PackedBlock | null {
  const start = at + MAP_BLOCK.lengthBytes;

  if (start > bytes.length) {
    return null;
  }

  const headEnd = start + bytes.readUInt32BE(at);

  if (headEnd - start > MAP_BLOCK.longestHead) {
    throw new Error('The map is broken: a block has a head that is too long.');
  }

  if (headEnd > bytes.length) {
    return null;
  }

  const wire: Wire = { bytes, at: start };
  let type = '';
  let length = 0;

  while (wire.at < headEnd) {
    const key = readNumber(wire);

    if (key === MAP_KEYS.head.type) {
      const { from, to } = skipField(wire, key);

      type = bytes.toString('latin1', from, to);
    } else if (key === MAP_KEYS.head.bytes) {
      length = readNumber(wire);
    } else {
      skipField(wire, key);
    }
  }

  const to = headEnd + length;

  return to > bytes.length ? null : { type, data: bytes.subarray(headEnd, to), to };
}

/** Opens the data of a block, which are packed or, seldom, plain. */
export async function unpack(data: Buffer): Promise<Buffer> {
  const wire: Wire = { bytes: data, at: 0 };

  while (wire.at < data.length) {
    const key = readNumber(wire);

    if (key === MAP_KEYS.blob.plain || key === MAP_KEYS.blob.packed) {
      const { from, to } = readSpan(wire);
      const bytes = data.subarray(from, to);

      return key === MAP_KEYS.blob.plain
        ? bytes
        : promisify(inflate)(bytes, { maxOutputLength: MAP_BLOCK.longestOpen });
    }

    skipField(wire, key);
  }

  throw new Error('The map is broken: a block has nothing in it, or is packed in a way that this program cannot open.');
}

async function* cutBlocks(
  file: RemoteFile,
  from: number,
  to: number,
  { bytes, pieces: many }: MapAhead,
): AsyncGenerator<PackedBlock> {
  const starts = Array.from({ length: Math.ceil((to - from) / bytes) }, (_, index) => from + index * bytes);
  const pieces = ahead(starts, many, start => file.read(start, Math.min(start + bytes, to)));
  let rest = Buffer.alloc(0);

  for await (const piece of pieces) {
    let at = 0;

    rest = Buffer.concat([rest, piece]);

    for (let block = cutBlock(rest, at); block !== null; block = cutBlock(rest, at)) {
      if (block.type === MAP_BLOCK.data) {
        yield block;
      } else if (block.type !== MAP_BLOCK.head) {
        throw new Error(`The map is broken: a block of ${file.url} is of no known kind.`);
      }

      at = block.to;
    }

    rest = rest.subarray(at);
  }

  if (rest.length > 0) {
    throw new Error(`The map is broken: ${file.url} has a block that is not whole.`);
  }
}
