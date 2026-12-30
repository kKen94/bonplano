import { zstdDecompressSync } from 'node:zlib';
import {
  type AsyncBuffer,
  type FileMetaData,
  parquetMetadataAsync,
  parquetReadObjects,
  type RowGroup,
} from 'hyparquet';
import { OVERTURE, OVERTURE_AHEAD } from '../constants/overture.ts';
import type { OtherPlace } from '../models/other-place.model.ts';
import type { OvertureRow } from '../models/overture-row.model.ts';
import type { Reader } from '../models/reader.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import type { Span } from '../models/wire.model.ts';
import { ahead } from './ahead.helper.ts';
import { listBucket } from './bucket.helper.ts';
import { toOtherPlace } from './overture-row.helper.ts';

/** Finds the last release of the places of Overture: its files, and its day. */
export async function findOverture(
  reader: Pick<Reader, 'readData'>,
): Promise<{ readonly files: readonly RemoteFile[]; readonly date: string }> {
  const { bucket, places, release, releases } = OVERTURE;
  const { folders } = await listBucket(reader, bucket, { prefix: releases });
  const last = folders.at(-1) ?? '';
  const { files } = await listBucket(reader, bucket, { prefix: `${last}${places}` });
  const date = release.exec(last)?.[1];

  if (date === undefined || files.length === 0) {
    throw new Error(`${bucket}${last} has no places.`);
  }

  return { files, date };
}

/**
 * Reads the places of Overture where people eat, drink and sleep, some thousands at a time and in no order.
 *
 * @see https://parquet.apache.org/docs/file-format/
 */
export async function* readOverture(file: RemoteFile): AsyncGenerator<readonly OtherPlace[]> {
  const metadata = await parquetMetadataAsync({
    byteLength: file.bytes,
    slice: async (from, to = file.bytes) => toArrayBuffer(await file.read(from, to)),
  });
  const parts = ahead(metadata.row_groups, OVERTURE_AHEAD, async group => {
    const { from, to } = spanOf(group);

    return { group, from, bytes: await file.read(from, to) };
  });

  for await (const { bytes, from, group } of parts) {
    const rows = await readRows(metadata, group, {
      byteLength: file.bytes,
      slice: (start, end = file.bytes) => toArrayBuffer(bytes.subarray(start - from, end - from)),
    });

    yield rows.map(toOtherPlace).filter(place => place !== null);
  }
}

/** Reads the rows of a part of the table: each part has some thousands of them, with their columns one after the other. */
async function readRows(metadata: FileMetaData, group: RowGroup, file: AsyncBuffer): Promise<readonly OvertureRow[]> {
  const rows: readonly unknown[] = await parquetReadObjects({
    file,
    metadata: { ...metadata, row_groups: [group], num_rows: group.num_rows },
    columns: [...OVERTURE.columns],
    compressors: { ZSTD: bytes => zstdDecompressSync(bytes) },
  });

  if (rows.length !== Number(group.num_rows)) {
    throw new Error(`A part of Overture has ${rows.length} rows instead of ${group.num_rows}.`);
  }

  return rows as readonly OvertureRow[];
}

/** Where the columns of a part of the table are in its file. */
function spanOf({ columns }: RowGroup): Span {
  const spans = columns.map(({ meta_data: column }) => {
    const from = Number(column?.dictionary_page_offset ?? column?.data_page_offset);

    return { from, to: from + Number(column?.total_compressed_size) };
  });

  return { from: Math.min(...spans.map(({ from }) => from)), to: Math.max(...spans.map(({ to }) => to)) };
}

function toArrayBuffer(bytes: Buffer): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
