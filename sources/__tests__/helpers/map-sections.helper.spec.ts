import { describe, expect, it } from 'vitest';
import { kindOf, openBlock, sieveOf } from '../../src/helpers/map-block.helper.ts';
import { readBlocks } from '../../src/helpers/map-file.helper.ts';
import { findSections } from '../../src/helpers/map-sections.helper.ts';
import type { RemoteFile } from '../../src/models/remote-file.model.ts';
import type { Span } from '../../src/models/wire.model.ts';
import { allOf } from '../fixtures/all-of.fixture.ts';
import { fileOf } from '../fixtures/remote-file.fixture.ts';
import { blockOf, dataOf, field, headOf, mapOf, packed } from '../fixtures/world-map.fixture.ts';

const DRAWN = {
  points: Array.from({ length: 90 }, (_, index) => ({ id: index + 1, tags: { name: `Point ${index}` } })),
  lines: Array.from({ length: 60 }, (_, index) => ({ id: index + 1, points: [1, 2], tags: { name: `Line ${index}` } })),
  groups: Array.from({ length: 30 }, (_, index) => ({ id: index + 1, members: [], tags: { name: `Group ${index}` } })),
};
const SMALL = { near: 300, block: 1000 };

/** How many blocks of each kind there are in a part of a map. */
async function kindsIn(file: RemoteFile, { from, to }: Span): Promise<Readonly<Record<string, number>>> {
  const blocks = (await allOf(readBlocks(file, from, to))).map(bytes => openBlock(bytes, sieveOf({})));
  const count = (kind: number): number => {
    return blocks.filter(block => block.groups.some(group => kindOf(block, group) === kind)).length;
  };

  return { points: count(18), lines: count(26), groups: count(34) };
}

describe('findSections', () => {
  it('Given a map with many blocks, When its parts are found, Then each has all the blocks of its kind, and few others', async () => {
    const file = fileOf(mapOf(DRAWN, 3));
    const { groups, lines, points } = await findSections(file, SMALL);
    const [inPoints, inLines, inGroups] = await Promise.all([points, lines, groups].map(part => kindsIn(file, part)));

    expect(inPoints?.['points']).toBe(30);
    expect(inLines?.['lines']).toBe(20);
    expect(inGroups?.['groups']).toBe(10);
    expect(inPoints?.['lines']).toBeLessThan(5);
    expect((inLines?.['points'] ?? NaN) + (inLines?.['groups'] ?? NaN)).toBeLessThan(5);
    expect(inGroups?.['lines']).toBeLessThan(5);
  });

  it('Given a small map, When its parts are found, Then each is all of it', async () => {
    const file = fileOf(mapOf(DRAWN));
    const all = { from: 0, to: file.bytes };

    await expect(findSections(file)).resolves.toEqual({ points: all, lines: all, groups: all });
  });

  it.each([
    { what: 'points alone', drawn: { points: DRAWN.points } },
    { what: 'no points', drawn: { lines: DRAWN.lines, groups: DRAWN.groups } },
  ])('Given a map with $what, When its parts are found, Then none of its blocks is lost', async ({ drawn }) => {
    const file = fileOf(mapOf(drawn, 3));
    const { groups, lines, points } = await findSections(file, SMALL);

    await expect(kindsIn(file, points)).resolves.toMatchObject({ points: (drawn.points?.length ?? 0) / 3 });
    await expect(kindsIn(file, lines)).resolves.toMatchObject({ lines: (drawn.lines?.length ?? 0) / 3 });
    await expect(kindsIn(file, groups)).resolves.toMatchObject({ groups: (drawn.groups?.length ?? 0) / 3 });
  });

  it('Given blocks that are longer than what is asked for, When a part is looked for, Then it does not guess', async () => {
    await expect(findSections(fileOf(mapOf(DRAWN, 60)), { near: 300, block: 200 })).rejects.toThrow(
      'No block of the map begins near',
    );
  });

  it.each([
    { what: 'needs something new', needs: ['OsmSchema-V0.6', 'HistoricalInformation'], has: ['Sort.Type_then_ID'] },
    { what: 'is in no order', needs: ['OsmSchema-V0.6'], has: ['Has_Metadata'] },
  ])('Given a map that $what, When its parts are found, Then it is not read', async ({ has, needs }) => {
    const file = fileOf(
      Buffer.concat([blockOf('OSMHeader', packed(headOf(needs, has))), blockOf('OSMData', packed(dataOf({})))]),
    );

    await expect(findSections(file)).rejects.toThrow(`it needs ${needs.join(', ')} and has ${has.join(', ')}.`);
  });

  it.each([
    { what: 'begins with data', bytes: blockOf('OSMData', field(1, 'x')) },
    { what: 'has nothing', bytes: Buffer.alloc(0) },
  ])('Given a file that $what, When its parts are found, Then it is not a map', async ({ bytes }) => {
    await expect(findSections(fileOf(bytes, 'https://a-map.example'))).rejects.toThrow(
      'https://a-map.example does not begin as a map',
    );
  });
});
