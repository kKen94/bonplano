import { describe, expect, it } from 'vitest';
import { readDeltas, readNumber, readSpan, skipField } from '../../src/helpers/wire.helper.ts';
import type { Wire } from '../../src/models/wire.model.ts';

const wireOf = (...bytes: readonly number[]): Wire => ({ bytes: Buffer.from(bytes), at: 0 });

// The first two are the examples of https://protobuf.dev/programming-guides/encoding/.
describe('readNumber', () => {
  it.each([
    { bytes: [0x01], number: 1 },
    { bytes: [0x96, 0x01], number: 150 },
    { bytes: [0x7f], number: 127 },
    { bytes: [0x80, 0x01], number: 128 },
    { bytes: [0x80, 0x80, 0x80, 0x80, 0x10], number: 2 ** 32 },
    { bytes: [0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x0f], number: Number.MAX_SAFE_INTEGER },
  ])(
    'Given the bytes of $number, When they are read, Then it is that, and the wire is after it',
    ({ bytes, number }) => {
      const wire = wireOf(...bytes, 0x05);

      expect(readNumber(wire)).toBe(number);
      expect(wire.at).toBe(bytes.length);
    },
  );

  it.each([{ bytes: [] }, { bytes: [0x96] }])(
    'Given bytes that end too early, When read, Then it does not go on',
    ({ bytes }) => {
      const wire = wireOf(...bytes);

      expect(readNumber(wire)).toBeLessThan(128);
      expect(wire.at).toBe(bytes.length + 1);
    },
  );
});

describe('skipField', () => {
  it('Given a field with a number, When it is skipped, Then the wire is after its number', () => {
    const wire = wireOf(0x08, 0x96, 0x01, 0x10);

    expect(skipField(wire, readNumber(wire))).toEqual({ from: 1, to: 3 });
    expect(wire.at).toBe(3);
  });

  it('Given a field with a text, When it is skipped, Then it says where the text is', () => {
    const wire = wireOf(0x12, 0x03, 0x62, 0x61, 0x72, 0x08);
    const { from, to } = skipField(wire, readNumber(wire));

    expect(wire.bytes.toString('utf8', from, to)).toBe('bar');
    expect(wire.at).toBe(5);
  });

  it('Given a field written in a way that the map does not use, When it is skipped, Then the reading stops', () => {
    expect(() => skipField(wireOf(0, 0, 0, 0), 13)).toThrow('The map has a field written in a way');
  });
});

describe('readSpan', () => {
  it('Given how long a field is, When it is read, Then the wire is where the field begins', () => {
    const wire = wireOf(0x03, 0x62, 0x61, 0x72);

    expect(readSpan(wire)).toEqual({ from: 1, to: 4 });
    expect(wire.at).toBe(1);
  });
});

describe('readDeltas', () => {
  it('Given how much each number is more than the one before, When they are read, Then they are the numbers', () => {
    // As in the page above: 0 is 0, 1 is -1, 2 is 1, 3 is -2, and 0xfffffffe is 0x7fffffff.
    const bytes = Buffer.from([0x00, 0x01, 0x02, 0x03, 0xfe, 0xff, 0xff, 0xff, 0x0f, 0x09]);
    const into = new Float64Array(5);

    expect(readDeltas(bytes, { from: 0, to: 9 }, into)).toBe(5);
    expect([...into]).toEqual([0, -1, 0, -2, 0x7fffffff - 2]);
  });

  it('Given more numbers than the room for them, When they are read, Then it says how many they were', () => {
    const into = new Float64Array(1);

    expect(readDeltas(Buffer.from([0x02, 0x02, 0x02]), { from: 0, to: 3 }, into)).toBe(3);
    expect([...into]).toEqual([1]);
  });

  it('Given numbers that end too early, When they are read, Then nothing is read after them', () => {
    expect(readDeltas(Buffer.from([0x80]), { from: 0, to: 1 }, new Float64Array(1))).toBe(1);
    expect(readDeltas(Buffer.alloc(0), { from: 0, to: 2 }, new Float64Array(2))).toBe(2);
  });
});
