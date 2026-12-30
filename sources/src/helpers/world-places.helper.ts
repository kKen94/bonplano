import { join } from 'node:path';
import { BASE_TAGS, LINES_AT_ONCE } from '../constants/base.ts';
import { GONE } from '../constants/map.ts';
import { MAP_KEYS } from '../constants/world-map.ts';
import type { FoundLines } from '../models/found-lines.model.ts';
import type { MapBlock } from '../models/map-block.model.ts';
import type { MapShape } from '../models/map-element.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import type { SoughtPoints } from '../models/sought-points.model.ts';
import type { Span } from '../models/wire.model.ts';
import type { WorldPlace } from '../models/world-place.model.ts';
import { addLines, readLinesOf } from './lines-on-disk.helper.ts';
import { kindOf, openBlock, sieveOf } from './map-block.helper.ts';
import { readBlocks } from './map-file.helper.ts';
import { createPointReader } from './map-points.helper.ts';
import { findSections } from './map-sections.helper.ts';
import { readLineGroups, readLines } from './map-shapes.helper.ts';
import { numberAt } from './number-at.helper.ts';
import { createFollower, indexIn, sortedOnce } from './sorted.helper.ts';

/**
 * Reads the map of the whole world once, and gives the places of the base as it finds them, in no order.
 *
 * Only the points say where they are. So the file is read from its end: the groups first, which say what lines they are
 * made of, then the lines, which say what points, and then the points, each looked for while they all go by.
 *
 * @param folder an empty folder, where the lines wait until it is known where they are.
 */
export async function* readWorldPlaces(file: RemoteFile, folder: string): AsyncGenerator<readonly WorldPlace[]> {
  const waiting = join(folder, 'lines.jsonl');
  const sections = await findSections(file);
  const groups: MapShape[] = [];

  for await (const { block, group } of readGroups(file, sections.groups, MAP_KEYS.group.group)) {
    groups.push(...readLineGroups(block, group));
  }

  const { byLine, points } = await findLines(file, sections.lines, groups, waiting);
  const readPoints = createPointReader(points);

  for await (const { block, group } of readGroups(file, sections.points, MAP_KEYS.group.points)) {
    yield whatIsThere(readPoints(block, group).map(({ id, ...point }) => ({ id: `n${id}`, ...point })));
  }

  for await (const lines of readLinesOf<MapShape>(waiting, LINES_AT_ONCE)) {
    yield whatIsThere(lines.flatMap(line => toPlace('w', line, line.parts, points)));
  }

  yield whatIsThere(
    groups.flatMap(group => {
      const parts = group.parts.flatMap(line => byLine.get(line) ?? []);

      return toPlace('r', group, parts, points);
    }),
  );
}

/** Opens a part of the map, and gives the elements of a kind a few thousand at a time. */
async function* readGroups(
  file: RemoteFile,
  { from, to }: Span,
  key: number,
): AsyncGenerator<{ readonly block: MapBlock; readonly group: Span }> {
  const sieve = sieveOf(BASE_TAGS);

  for await (const bytes of readBlocks(file, from, to)) {
    const block = openBlock(bytes, sieve);

    for (const group of block.groups) {
      if (kindOf(block, group) === key) {
        yield { block, group };
      }
    }
  }
}

/** Finds the lines that are places, which are put on the disk, and the ones that the groups are made of. */
async function findLines(
  file: RemoteFile,
  section: Span,
  groups: readonly MapShape[],
  waiting: string,
): Promise<FoundLines> {
  const linesOfGroups = sortedOnce(groups.flatMap(({ parts }) => parts));
  const isSought = createFollower(linesOfGroups);
  const byLine = new Map<number, readonly number[]>();
  const points: number[] = [];

  // The file has to be there also when there are no lines.
  await addLines(waiting, []);

  for await (const { block, group } of readGroups(file, section, MAP_KEYS.group.line)) {
    const lines = readLines(block, group, isSought);

    for (const { id, parts } of lines) {
      points.push(...parts);

      if (indexIn(linesOfGroups, id) >= 0) {
        byLine.set(id, parts);
      }
    }

    const places = lines.filter(({ tags }) => Object.keys(tags).length > 0);

    await addLines(
      waiting,
      places.map(line => JSON.stringify(line)),
    );
  }

  const ids = sortedOnce(points);

  return {
    byLine,
    points: {
      ids,
      latitudes: new Float64Array(ids.length).fill(NaN),
      longitudes: new Float64Array(ids.length).fill(NaN),
    },
  };
}

/** The place that a shape is, halfway between the farthest of its points. None when none of them is on the map. */
function toPlace(
  letter: string,
  { date, id, tags }: MapShape,
  parts: readonly number[],
  { ids, latitudes, longitudes }: SoughtPoints,
): readonly WorldPlace[] {
  const found = parts.map(part => indexIn(ids, part)).filter(index => !Number.isNaN(numberAt(latitudes, index)));
  const halfway = (numbers: Float64Array): number => {
    const its = found.map(index => numberAt(numbers, index));

    return (Math.min(...its) + Math.max(...its)) / 2;
  };

  return found.length === 0
    ? []
    : [
        {
          id: `${letter}${id}`,
          tags,
          date,
          position: { latitude: halfway(latitudes), longitude: halfway(longitudes) },
        },
      ];
}

/** Takes away what closed and is still on the map. */
function whatIsThere(places: readonly WorldPlace[]): readonly WorldPlace[] {
  return places.filter(({ tags }) => !Object.keys(tags).some(tag => GONE.test(tag)));
}
