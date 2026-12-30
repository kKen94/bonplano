import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BASE_INDEX, PILES, TELL_EVERY } from '../constants/base.ts';
import { MAP_ATTRIBUTION } from '../constants/map.ts';
import { OVERTURE, OVERTURE_ATTRIBUTION, SURE_ALONE } from '../constants/overture.ts';
import type { BaseCounts } from '../models/base-counts.model.ts';
import type { BaseIndex } from '../models/base-index.model.ts';
import type { BaseSources } from '../models/base-sources.model.ts';
import type { ChainFinder } from '../models/chain-finder.model.ts';
import type { PlacesAside } from '../models/places-aside.model.ts';
import { areaOf } from './area.helper.ts';
import { toBaseFile, toListed } from './base-file.helper.ts';
import { createChainFinder } from './chains.helper.ts';
import { cutArea } from './cut-area.helper.ts';
import { joinPlaces } from './join-places.helper.ts';
import { readOverture } from './overture.helper.ts';
import { createPiles } from './piles.helper.ts';
import { readWorldPlaces } from './world-places.helper.ts';

/**
 * Makes the base: the places of the whole world where one eats, drinks, sleeps and sees something, by where they are.
 *
 * The world does not fit in the memory, so its places are put aside on the disk, and then taken a part at a time. By then
 * the names of the chains are known, which one part alone does not tell.
 *
 * @param work an empty folder for what is needed only meanwhile, some gigabytes.
 * @param base an empty folder for the files.
 * @param tell what has been done, to whoever is waiting.
 */
export async function makeBase(
  { map, overture }: BaseSources,
  { base, work }: { readonly work: string; readonly base: string },
  tell: (text: string) => Promise<void>,
): Promise<BaseCounts> {
  const chains = createChainFinder();
  const aside: PlacesAside = {
    onMap: await createPiles(join(work, 'map')),
    elsewhere: await createPiles(join(work, 'elsewhere')),
  };
  const onMap = await putMapAside(map.file, work, aside.onMap, chains, tell);
  const elsewhere = await putOthersAside(overture.files, aside.elsewhere, chains, tell);
  const counts = await writeFiles(aside, chains, base, {
    map: { ...MAP_ATTRIBUTION, date: map.date },
    overture: { ...OVERTURE_ATTRIBUTION, date: overture.date },
  });

  await tell(`the base has ${counts.places} places in ${counts.files} files`);

  return { onMap, elsewhere, ...counts };
}

/** Puts aside the places of the map, and tells how many they are. */
async function putMapAside(
  file: BaseSources['map']['file'],
  work: string,
  pile: PlacesAside['onMap'],
  chains: ChainFinder,
  tell: (text: string) => Promise<void>,
): Promise<number> {
  let count = 0;
  let next = 0;

  for await (const places of readWorldPlaces(file, work)) {
    places.forEach(chains.learn);
    await pile.add(places);
    count += places.length;

    // The first time, with almost none, says when the points begin: they are most of the map.
    if (count >= next) {
      await tell(`${count} places of the map`);
      next += TELL_EVERY;
    }
  }

  return count;
}

/** Puts aside the places of the files of Overture, and tells how many they are. */
async function putOthersAside(
  files: BaseSources['overture']['files'],
  pile: PlacesAside['elsewhere'],
  chains: ChainFinder,
  tell: (text: string) => Promise<void>,
): Promise<number> {
  let count = 0;

  for (const [index, file] of files.entries()) {
    for await (const places of readOverture(file)) {
      places.filter(({ confidence, isClosed }) => confidence >= SURE_ALONE && !isClosed).forEach(chains.learn);
      await pile.add(places);
      count += places.length;
    }

    await tell(`${count} places of Overture, from ${index + 1} of ${files.length} files`);
  }

  return count;
}

/** Joins the places that were put aside, a part of the world at a time, and writes the files. */
async function writeFiles(
  { elsewhere, onMap }: PlacesAside,
  chains: ChainFinder,
  base: string,
  attributions: BaseIndex['attributions'],
): Promise<Omit<BaseCounts, 'onMap' | 'elsewhere'>> {
  const counts = { places: 0, confirmed: 0, onlyElsewhere: 0, files: 0, bytes: 0 };
  const files: Record<string, number> = {};

  await mkdir(base, { recursive: true });

  for (const area of new Set([...(await onMap.areas()), ...(await elsewhere.areas())])) {
    const joined = joinPlaces(await onMap.take(area), await elsewhere.take(area), attributions.overture.date);
    const places = chains
      .withoutChains(joined)
      .filter(({ position }) => areaOf(position, PILES.depth) === area)
      .map(toListed);

    counts.places += places.length;
    counts.confirmed += places.filter(({ isConfirmed }) => isConfirmed).length;
    counts.onlyElsewhere += places.filter(({ id }) => id.startsWith(OVERTURE.letter)).length;

    for (const [part, its] of cutArea(area, places)) {
      const text = toBaseFile(its);

      files[part] = its.length;
      counts.files += 1;
      counts.bytes += Buffer.byteLength(text);
      await writeFile(join(base, `${part}.json`), text);
    }
  }

  await writeFile(join(base, BASE_INDEX), `${JSON.stringify({ attributions, files } satisfies BaseIndex)}\n`);

  return counts;
}
