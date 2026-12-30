import { zstdCompressSync } from 'node:zlib';
import type { SchemaElement } from 'hyparquet';
import { parquetWriteBuffer } from 'hyparquet-writer';
import { OVERTURE } from '../../src/constants/overture.ts';
import type { OvertureRow } from '../../src/models/overture-row.model.ts';
import { CENTER } from './city.fixture.ts';

const TEXT = { type: 'BYTE_ARRAY', converted_type: 'UTF8', repetition_type: 'OPTIONAL' } as const;
const NUMBER = { type: 'DOUBLE', repetition_type: 'OPTIONAL' } as const;

/** Something with parts, each with its name. */
const parts = (name: string, ...its: readonly SchemaElement[][]): SchemaElement[] => [
  { name, num_children: its.length, repetition_type: 'OPTIONAL' },
  ...its.flat(),
];

/** A list, as such tables write them. */
const list = (name: string, ...element: readonly SchemaElement[]): SchemaElement[] => [
  { name, num_children: 1, repetition_type: 'OPTIONAL', converted_type: 'LIST' },
  { name: 'list', num_children: 1, repetition_type: 'REPEATED' },
  ...element,
];

const text = (name: string): SchemaElement[] => [{ name, ...TEXT }];
const number = (name: string): SchemaElement[] => [{ name, ...NUMBER }];

/** The columns that the program reads, laid out as in the real ones. */
const COLUMNS: Readonly<Record<(typeof OVERTURE.columns)[number], SchemaElement[]>> = {
  id: text('id'),
  names: parts('names', text('primary')),
  basic_category: text('basic_category'),
  taxonomy: parts('taxonomy', text('primary')),
  confidence: number('confidence'),
  operating_status: text('operating_status'),
  websites: list('websites', { name: 'element', ...TEXT }),
  addresses: list('addresses', ...parts('element', text('freeform'))),
  brand: parts('brand', text('wikidata'), parts('names', text('primary'))),
  bbox: parts('bbox', number('xmin'), number('ymin'), number('xmax'), number('ymax')),
};

/** Writes a table of Overture, in parts of so many rows. */
export function tableOf(rows: readonly OvertureRow[], rowGroupSize = 1000): Buffer {
  return Buffer.from(
    parquetWriteBuffer({
      columnData: OVERTURE.columns.map(name => ({ name, data: rows.map(row => row[name] ?? null) })),
      schema: [{ name: 'root', num_children: OVERTURE.columns.length }, ...Object.values(COLUMNS).flat()],
      codec: 'ZSTD',
      compressors: { ZSTD: bytes => zstdCompressSync(bytes) },
      rowGroupSize,
    }),
  );
}

/** A restaurant in the middle of the city, when a test does not say otherwise. */
export function overtureRow(name: string, changes: Partial<OvertureRow> = {}): OvertureRow {
  const { latitude, longitude } = CENTER;

  return {
    id: name,
    names: { primary: name },
    basic_category: 'restaurant',
    taxonomy: { primary: 'restaurant' },
    confidence: 1,
    operating_status: null,
    websites: null,
    addresses: null,
    brand: null,
    bbox: { xmin: longitude, xmax: longitude, ymin: latitude, ymax: latitude },
    ...changes,
  };
}
