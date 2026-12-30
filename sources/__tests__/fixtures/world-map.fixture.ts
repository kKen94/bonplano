import { deflateSync } from 'node:zlib';

/** What somebody drew on a map. When it was drawn is not always what a test is about. */
interface Drawn {
  readonly id: number;
  readonly tags?: Readonly<Record<string, string>>;
  readonly date?: string;
}

export interface DrawnPoint extends Drawn {
  readonly latitude?: number;
  readonly longitude?: number;
}

/** A line goes through some points. */
export interface DrawnLine extends Drawn {
  readonly points: readonly number[];
}

export interface DrawnGroup extends Drawn {
  readonly members: readonly {
    readonly id: number;
    readonly kind?: 'point' | 'line' | 'group';
    readonly role?: string;
  }[];
}

export interface DrawnMap {
  readonly points?: readonly DrawnPoint[];
  readonly lines?: readonly DrawnLine[];
  readonly groups?: readonly DrawnGroup[];
}

const DAY = '2026-12-01';
const KINDS = ['point', 'line', 'group'];

/** The texts of a block, each with its number: the first one is never used, because a zero ends the tags of a point. */
function createTexts(): { readonly all: string[]; readonly numberOf: (text: string) => number } {
  const all = [''];

  return {
    all,
    numberOf: text => {
      const index = all.indexOf(text, 1);

      return index < 0 ? all.push(text) - 1 : index;
    },
  };
}

/** Writes a number as such files do: seven bits in each byte, the lowest first. */
function numberIn(value: number): Buffer {
  const bytes: number[] = [];
  let rest = value;

  for (; rest > 127; rest = Math.floor(rest / 128)) {
    bytes.push((rest % 128) + 128);
  }

  return Buffer.from([...bytes, rest]);
}

/** Writes some numbers one after the other. */
export const numbersIn = (values: readonly number[]): Buffer => Buffer.concat(values.map(numberIn));

/** Writes some numbers as how much each is more, or less, than the one before. */
export function deltasIn(values: readonly number[]): Buffer {
  const steps = values.map((value, index) => value - (values[index - 1] ?? 0));

  return numbersIn(steps.map(step => (step < 0 ? -step * 2 - 1 : step * 2)));
}

/** Writes a field that has a number in it. */
export const plainField = (field: number, value: number): Buffer =>
  Buffer.concat([numberIn(field * 8), numberIn(value)]);

/** Writes a field that has some bytes in it: a text, a list, or other fields. */
export function field(number: number, ...parts: readonly (Buffer | string)[]): Buffer {
  const bytes = Buffer.concat(parts.map(part => Buffer.from(part)));

  return Buffer.concat([numberIn(number * 8 + 2), numberIn(bytes.length), bytes]);
}

/** Writes a block of the file: a small head that says what it is and how long, and then what is in it. */
export function blockOf(type: string, ...data: readonly Buffer[]): Buffer {
  const blob = Buffer.concat(data);
  // What the third field is for nobody knows any more, and there may be one.
  const head = Buffer.concat([field(1, type), field(2, 'an index'), plainField(3, blob.length)]);
  const length = Buffer.alloc(4);

  length.writeUInt32BE(head.length);

  return Buffer.concat([length, head, blob]);
}

/** Packs what is in a block, after how long it is once it is open. */
export function packed(open: Buffer): Buffer {
  return Buffer.concat([plainField(2, open.length), field(3, deflateSync(open))]);
}

/** Writes what a map says of itself. */
export function headOf(needs: readonly string[], has: readonly string[]): Buffer {
  return Buffer.concat([
    ...needs.map(need => field(4, need)),
    ...has.map(feature => field(5, feature)),
    field(16, 'whoever wrote it'),
  ]);
}

const secondsAt = (date: string): number => Date.parse(date) / 1000;
const stepsAt = (degrees: number): number => Math.round(degrees * 1e7);

function pointsIn(points: readonly DrawnPoint[], numberOf: (text: string) => number): Buffer {
  const dates = points.map(({ date = DAY }) => secondsAt(date));
  const tags = points.flatMap(({ tags: its = {} }) => [...Object.entries(its).flatMap(tag => tag.map(numberOf)), 0]);

  return field(
    2,
    field(
      2,
      field(1, deltasIn(points.map(({ id }) => id))),
      // The version of each comes before the day it was drawn, and nobody reads it.
      field(5, field(1, numbersIn(points.map(() => 1))), field(2, deltasIn(dates))),
      field(8, deltasIn(points.map(({ latitude = 0 }) => stepsAt(latitude)))),
      field(9, deltasIn(points.map(({ longitude = 0 }) => stepsAt(longitude)))),
      field(10, numbersIn(tags)),
    ),
  );
}

/** What lines and groups have in the same way: who they are, their tags, and when they were drawn. */
function commonOf({ date = DAY, id, tags = {} }: Drawn, numberOf: (text: string) => number): Buffer {
  return Buffer.concat([
    plainField(1, id),
    field(2, numbersIn(Object.keys(tags).map(numberOf))),
    field(3, numbersIn(Object.values(tags).map(numberOf))),
    field(4, plainField(1, 1), plainField(2, secondsAt(date))),
  ]);
}

function linesIn(lines: readonly DrawnLine[], numberOf: (text: string) => number): Buffer {
  return field(2, ...lines.map(line => field(3, commonOf(line, numberOf), field(8, deltasIn(line.points)))));
}

function groupsIn(groups: readonly DrawnGroup[], numberOf: (text: string) => number): Buffer {
  return field(
    2,
    ...groups.map(group => {
      const { members } = group;

      return field(
        4,
        commonOf(group, numberOf),
        field(8, numbersIn(members.map(({ role = 'outer' }) => numberOf(role)))),
        field(9, deltasIn(members.map(({ id }) => id))),
        field(10, numbersIn(members.map(({ kind = 'line' }) => KINDS.indexOf(kind)))),
      );
    }),
  );
}

/** Writes what is in a block of data: the texts first, and then the elements, each kind in a list of its own. */
export function dataOf({ groups = [], lines = [], points = [] }: DrawnMap, ...more: readonly Buffer[]): Buffer {
  const { all, numberOf } = createTexts();
  const lists = [
    ...(points.length === 0 ? [] : [pointsIn(points, numberOf)]),
    ...(lines.length === 0 ? [] : [linesIn(lines, numberOf)]),
    ...(groups.length === 0 ? [] : [groupsIn(groups, numberOf)]),
  ];

  return Buffer.concat([field(1, ...all.map(text => field(1, text))), ...lists, ...more]);
}

/**
 * Writes a map as the one of the world is written: the points first, then the lines, and then the groups.
 *
 * @param inBlock how many elements there are in each block, which has only one kind of them.
 */
export function mapOf({ groups = [], lines = [], points = [] }: DrawnMap, inBlock = 100): Buffer {
  const cut = <Element>(elements: readonly Element[]): readonly (readonly Element[])[] => {
    return Array.from({ length: Math.ceil(elements.length / inBlock) }, (_, index) => {
      return elements.slice(index * inBlock, (index + 1) * inBlock);
    });
  };
  const blocks: readonly DrawnMap[] = [
    ...cut(points).map(some => ({ points: some })),
    ...cut(lines).map(some => ({ lines: some })),
    ...cut(groups).map(some => ({ groups: some })),
  ];

  return Buffer.concat([
    blockOf('OSMHeader', packed(headOf(['OsmSchema-V0.6', 'DenseNodes'], ['Sort.Type_then_ID']))),
    ...blocks.map(block => blockOf('OSMData', packed(dataOf(block)))),
  ]);
}
