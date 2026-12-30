import { describe, expect, it } from 'vitest';
import { openBlock, sieveOf } from '../../src/helpers/map-block.helper.ts';
import {
  bitsOf,
  dayAt,
  fieldOf,
  isWanted,
  noteFields,
  roomForFields,
  tagsOf,
} from '../../src/helpers/map-tags.helper.ts';
import type { MapBlock } from '../../src/models/map-block.model.ts';
import { dataOf, field, plainField } from '../fixtures/world-map.fixture.ts';

/** A block with these texts, each as the key of the next one: they have the numbers from one on. */
const blockWith = (tags: Readonly<Record<string, string>>): MapBlock => {
  return openBlock(dataOf({ points: [{ id: 1, tags }] }), sieveOf({ amenity: 'bar|cafe', tourism: 'museum' }));
};

describe('bitsOf', () => {
  const block = blockWith({ name: 'bar', amenity: 'cafe', tourism: 'yes', highway: 'cafe' });
  // The texts are, from one on: name, bar, amenity, cafe, tourism, yes, highway.
  const [NAME, BAR, AMENITY, CAFE, TOURISM, YES, HIGHWAY] = [1, 2, 3, 4, 5, 6, 7];

  it.each([
    { what: 'a name, whatever it is', key: NAME, value: YES, bits: 1 },
    { what: 'a kind that is looked for', key: AMENITY, value: CAFE, bits: 2 },
    { what: 'a kind that is looked for, even if it is also a name', key: AMENITY, value: BAR, bits: 2 },
    { what: 'a kind that is not looked for', key: TOURISM, value: YES, bits: 0 },
    { what: 'the kind of another tag', key: TOURISM, value: CAFE, bits: 0 },
    { what: 'a tag that is not looked for', key: HIGHWAY, value: CAFE, bits: 0 },
    { what: 'a text that is not there', key: 99, value: 99, bits: 0 },
    { what: 'a value that is not there', key: AMENITY, value: 99, bits: 0 },
  ])('Given $what, When its bits are asked for, Then they are $bits', ({ bits, key, value }) => {
    expect(bitsOf(block, key ?? 0, value ?? 0)).toBe(bits);
  });
});

describe('isWanted', () => {
  it('Given the bits of some elements, When they are looked at, Then a name and a kind are both needed', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].filter(isWanted)).toEqual([3, 5, 7]);
  });
});

describe('tagsOf', () => {
  it('Given the tags of an element, When they are written, Then only the ones that are kept are there', () => {
    const block = blockWith({ name: 'Uno', amenity: 'bar', wheelchair: 'yes', 'disused:shop': 'bakery' });
    const tags: readonly (readonly [number, number])[] = [
      [1, 2],
      [3, 4],
      [5, 6],
      [7, 8],
    ];

    // What says that something is not there any more is kept too: who reads it takes the place away.
    expect(tagsOf(block, tags)).toEqual({ name: 'Uno', amenity: 'bar', 'disused:shop': 'bakery' });
  });
});

describe('dayAt', () => {
  it('Given a moment in the steps of a block, When its day is asked for, Then it is the one of Greenwich', () => {
    expect(dayAt({ milliseconds: 1000 }, Date.parse('2026-12-27T23:59:59Z') / 1000)).toBe('2026-12-27');
    expect(dayAt({ milliseconds: 60_000 }, Date.parse('2026-12-28T00:00:00Z') / 60_000)).toBe('2026-12-28');
  });
});

describe('noteFields', () => {
  it('Given an element, When its fields are noted, Then each is where it is, and the ones that are not there are empty', () => {
    const bytes = Buffer.concat([plainField(1, 300), field(8, 'abc'), field(400, 'nobody reads it')]);
    const fields = roomForFields();

    noteFields({ bytes, at: 0 }, bytes.length, fields);

    const { from, to } = fieldOf(fields, 8);

    expect(fieldOf(fields, 1)).toEqual({ from: 1, to: 3 });
    expect(bytes.toString('utf8', from, to)).toBe('abc');
    expect(fieldOf(fields, 2)).toEqual({ from: 0, to: 0 });
  });

  it('Given the room of another element, When the fields of the next are noted, Then nothing of the first is left', () => {
    const fields = roomForFields();

    noteFields({ bytes: field(8, 'abc'), at: 0 }, 5, fields);
    noteFields({ bytes: Buffer.alloc(0), at: 0 }, 0, fields);

    expect(fieldOf(fields, 8)).toEqual({ from: 0, to: 0 });
  });
});
