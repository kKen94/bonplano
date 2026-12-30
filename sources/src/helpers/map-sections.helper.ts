import { MAP_BLOCK, MAP_FEATURES, MAP_KEYS, MAP_SEARCH } from '../constants/world-map.ts';
import type { MapMilestone, MapSections } from '../models/map-sections.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import type { Wire } from '../models/wire.model.ts';
import { kindOf, openBlock, sieveOf } from './map-block.helper.ts';
import { cutBlock, unpack } from './map-file.helper.ts';
import { readNumber, skipField } from './wire.helper.ts';

/**
 * Finds the part of the map where each kind of elements is, by looking at a few blocks: only what is needed is read later,
 * in the order it is needed. The parts begin a bit before, or end a bit after, and hold some blocks of the kind beside.
 *
 * @param search how near to where a kind begins it is enough to get, and how many bytes to ask to find a block.
 * @throws when the map is not made as this program needs.
 */
export async function findSections(
  file: RemoteFile,
  search: { readonly near: number; readonly block: number } = MAP_SEARCH,
): Promise<MapSections> {
  await checkHead(file, search.block);

  const lines = await findEdge(file, MAP_KEYS.group.line, 0, search);
  const groups = await findEdge(file, MAP_KEYS.group.group, lines.from, search);

  return {
    points: { from: 0, to: lines.to },
    lines: { from: lines.from, to: groups.to },
    groups: { from: groups.from, to: file.bytes },
  };
}

/** Finds a block before the first one of a kind, and one after it or the end of the file, by halving what is between them. */
async function findEdge(
  file: RemoteFile,
  key: number,
  from: number,
  search: { readonly near: number; readonly block: number },
): Promise<{ readonly from: number; readonly to: number }> {
  let before = from;
  let after = file.bytes;

  while (after - before > search.near) {
    const milestone = await findBlock(file, Math.floor((before + after) / 2), search.block);

    if (milestone.key < key) {
      before = milestone.at;
    } else {
      after = milestone.at;
    }
  }

  return { from: before, to: after };
}

/** Finds the first block that begins after a byte. */
async function findBlock(file: RemoteFile, from: number, most: number): Promise<MapMilestone> {
  const bytes = await file.read(from, Math.min(from + most, file.bytes));
  const at = bytes.indexOf(MAP_BLOCK.mark, MAP_BLOCK.lengthBytes, 'latin1') - MAP_BLOCK.lengthBytes;
  const block = at < 0 ? null : cutBlock(bytes, at);

  if (block === null) {
    throw new Error(`No block of the map begins near its byte ${from}.`);
  }

  const open = openBlock(await unpack(block.data), sieveOf({}));
  const [group = { from: 0, to: 0 }] = open.groups;

  return { at: from + at, key: kindOf(open, group) };
}

/** Reads what the map says of itself. */
async function checkHead(file: RemoteFile, most: number): Promise<void> {
  const block = cutBlock(await file.read(0, Math.min(most, file.bytes)), 0);

  if (block?.type !== MAP_BLOCK.head) {
    throw new Error(`${file.url} does not begin as a map does.`);
  }

  const wire: Wire = { bytes: await unpack(block.data), at: 0 };
  const needs: string[] = [];
  const has: string[] = [];

  while (wire.at < wire.bytes.length) {
    const key = readNumber(wire);
    const { from, to } = skipField(wire, key);
    const list = key === MAP_KEYS.about.needs ? needs : key === MAP_KEYS.about.has ? has : null;

    list?.push(wire.bytes.toString('latin1', from, to));
  }

  const { known, sorted } = MAP_FEATURES;
  const unknown = needs.filter(need => !(known as readonly string[]).includes(need));

  if (unknown.length > 0 || !has.includes(sorted)) {
    throw new Error(`The map is not made as it was: it needs ${needs.join(', ')} and has ${has.join(', ')}.`);
  }
}
