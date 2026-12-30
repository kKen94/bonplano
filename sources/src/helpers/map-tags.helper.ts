import { BASE_TAGS, KEPT_TAGS } from '../constants/base.ts';
import { GONE } from '../constants/map.ts';
import { ELEMENT_FIELDS } from '../constants/world-map.ts';
import type { MapBlock } from '../models/map-block.model.ts';
import type { Span, Wire } from '../models/wire.model.ts';
import { textAt } from './map-block.helper.ts';
import { numberAt } from './number-at.helper.ts';
import { readNumber, skipField } from './wire.helper.ts';

/** Tells whether the bits of an element have the one of the name and at least another one. */
export function isWanted(bits: number): boolean {
  return bits > 1 && bits % 2 === 1;
}

/** The bits of a tag: the ones that its value has too, or the one of the name, which can be anything. */
export function bitsOf({ keys, values }: MapBlock, key: number, value: number): number {
  const bits = keys[key] ?? 0;

  return bits === 1 ? bits : bits & (values[value] ?? 0);
}

/**
 * Writes the tags that are kept, from the numbers that their keys and their values have in the block: also the ones that
 * say that a place is not there any more.
 */
export function tagsOf(
  block: MapBlock,
  tags: Iterable<readonly [key: number, value: number]>,
): Readonly<Record<string, string>> {
  const kept: readonly string[] = [...Object.keys(BASE_TAGS), ...KEPT_TAGS];

  return Object.fromEntries(
    Array.from(tags, ([key, value]) => [textAt(block, key), value] as const)
      .filter(([name]) => kept.includes(name) || GONE.test(name))
      .map(([name, value]) => [name, textAt(block, value)]),
  );
}

/** The day of a moment that is written in the steps of a block, as "2026-12-27". */
export function dayAt({ milliseconds }: Pick<MapBlock, 'milliseconds'>, moment: number): string {
  return new Date(moment * milliseconds).toISOString().slice(0, 10);
}

/** Makes the room where `noteFields` notes the fields of an element. */
export function roomForFields(): Int32Array {
  return new Int32Array(ELEMENT_FIELDS.most * 2);
}

/**
 * Notes where each field of an element is, by its number. The ones that are not there are empty.
 *
 * @param fields where to note them, two numbers for each. It is one for all the elements, which are thousands of millions.
 */
export function noteFields(wire: Wire, to: number, fields: Int32Array): void {
  fields.fill(0);

  while (wire.at < to) {
    const key = readNumber(wire);
    const { from, to: end } = skipField(wire, key);
    const number = Math.min(key >>> 3, ELEMENT_FIELDS.most - 1);

    fields[number * 2] = from;
    fields[number * 2 + 1] = end;
  }
}

/** Where a field is, among the ones that were noted. */
export function fieldOf(fields: Int32Array, number: number): Span {
  return { from: numberAt(fields, number * 2), to: numberAt(fields, number * 2 + 1) };
}
