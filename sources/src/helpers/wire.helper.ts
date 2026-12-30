import type { Span, Wire } from '../models/wire.model.ts';

/**
 * Reads a number of the map: seven bits in each byte, the lowest first, and the eighth says that there is more.
 *
 * @see https://protobuf.dev/programming-guides/encoding/
 */
export function readNumber(wire: Wire): number {
  const { bytes } = wire;
  let byte = bytes[wire.at] ?? 0;

  wire.at += 1;

  if (byte < 128) {
    return byte;
  }

  let value = byte & 127;
  let size = 128;

  do {
    byte = bytes[wire.at] ?? 0;
    wire.at += 1;
    // Not a shift of the bits: the numbers of the elements are larger than 32 bits.
    value += (byte & 127) * size;
    size *= 128;
  } while (byte > 127);

  return value;
}

/** Steps over a field, by how its key says that it is written, and tells where what it holds is. */
export function skipField(wire: Wire, key: number): Span {
  const written = key % 8;

  if (written !== 0 && written !== 2) {
    throw new Error(`The map has a field written in a way that this program cannot read: ${key}.`);
  }

  if (written === 0) {
    const from = wire.at;

    readNumber(wire);

    return { from, to: wire.at };
  }

  const span = readSpan(wire);

  wire.at = span.to;

  return span;
}

/** Reads how long a field is, and leaves the wire where the field begins. */
export function readSpan(wire: Wire): Span {
  const length = readNumber(wire);

  return { from: wire.at, to: wire.at + length };
}

/**
 * Reads numbers that are written as how much each is more, or less, than the one before.
 *
 * @param into where they go. The ones that it has no room for are only counted.
 * @returns how many they are.
 */
export function readDeltas(bytes: Buffer, { from, to }: Span, into: Float64Array): number {
  let value = 0;
  let count = 0;

  for (let at = from; at < to; at += 1) {
    let byte = bytes[at] ?? 0;
    let delta = byte & 127;

    for (let size = 128; byte > 127; size *= 128) {
      at += 1;
      byte = bytes[at] ?? 0;
      delta += (byte & 127) * size;
    }

    // An even number is a step forward and an odd one a step back, so that the small steps are small numbers.
    value += delta % 2 === 0 ? delta / 2 : -(delta + 1) / 2;
    into[count] = value;
    count += 1;
  }

  return count;
}
