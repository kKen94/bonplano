import { describe, expect, it } from 'vitest';
import { BASE_TAGS } from '../../src/constants/base.ts';
import { openBlock, sieveOf } from '../../src/helpers/map-block.helper.ts';
import { readLineGroups, readLines } from '../../src/helpers/map-shapes.helper.ts';
import type { MapShape } from '../../src/models/map-element.model.ts';
import { dataOf, type DrawnGroup, type DrawnLine, type DrawnMap, field } from '../fixtures/world-map.fixture.ts';

const PARK = { name: 'Giardini Margherita', leisure: 'park' };
const CASTLE = { name: 'Castello', historic: 'castle' };

function read(
  drawn: DrawnMap,
  isSought: (id: number) => boolean = () => false,
  ...more: readonly Buffer[]
): readonly MapShape[] {
  const block = openBlock(dataOf(drawn, ...more), sieveOf(BASE_TAGS));

  return block.groups.flatMap(group => [...readLines(block, group, isSought), ...readLineGroups(block, group)]);
}

const line = (changes: Partial<DrawnLine>): DrawnLine => ({ id: 5, points: [1, 2], ...changes });
const group = (changes: Partial<DrawnGroup>): DrawnGroup => ({ id: 6, members: [{ id: 1 }], ...changes });

describe('readLines', () => {
  it('Given lines that are places and others that are not, When they are read, Then only the places are there', () => {
    const lines = [
      line({ id: 4, tags: { name: 'Via Roma', highway: 'residential' } }),
      line({ tags: { ...PARK, access: 'yes' }, date: '2026-11-30' }),
      line({ id: 7, tags: { leisure: 'park' } }),
    ];

    expect(read({ lines })).toEqual([{ id: 5, tags: PARK, date: '2026-11-30', parts: [1, 2] }]);
  });

  it('Given a line that a group is made of, When it is read, Then it is there, and it is not a place', () => {
    const lines = [line({ id: 4 }), line({ tags: { name: 'Via Roma', highway: 'residential' } })];

    expect(read({ lines }, id => id === 5)).toEqual([{ id: 5, tags: {}, date: '2026-12-01', parts: [1, 2] }]);
  });

  it.each([
    { points: [9, 8, 7, 6], parts: [9, 8, 7, 6] },
    { points: [10, 11, 12, 13, 14, 15, 16, 17], parts: [10, 12, 14, 16] },
    { points: [10, 11, 12, 13, 14], parts: [10, 11, 12, 13] },
    { points: [], parts: [] },
  ])(
    'Given a line through $points.length points, When it is read, Then a few all around are enough',
    ({ parts, points }) => {
      expect(read({ lines: [line({ points, tags: PARK })] })[0]?.parts).toEqual(parts);
    },
  );

  it('Given something beside the lines in their group, When they are read, Then it is stepped over', () => {
    expect(read({}, () => true, field(2, field(9, 'something new')))).toEqual([]);
  });
});

describe('readLineGroups', () => {
  it('Given a castle with a courtyard, When it is read, Then its parts are the walls around it', () => {
    const members = [
      { id: 30, role: 'outer' },
      { id: 31, role: 'inner' },
      { id: 32, role: '' },
      { id: 33, role: 'outer', kind: 'point' },
      { id: 34, role: 'entrance', kind: 'point' },
      { id: 35, role: 'outer', kind: 'group' },
    ] as const;

    expect(read({ groups: [group({ members, tags: CASTLE })] })).toEqual([
      { id: 6, tags: CASTLE, date: '2026-12-01', parts: [30, 32] },
    ]);
  });

  it('Given a group that is not a place, When it is read, Then it is left out, whoever is looked for', () => {
    const groups = [group({ tags: { name: 'Linea 20', type: 'route' } })];

    expect(read({ groups }, () => true)).toEqual([]);
  });
});
