import { POSITION_DECIMALS } from '../constants/base.ts';
import { CUISINE_IN_KIND, OVERTURE, OVERTURE_KINDS } from '../constants/overture.ts';
import type { OtherPlace } from '../models/other-place.model.ts';
import type { OvertureRow } from '../models/overture-row.model.ts';

/**
 * Writes a place of Overture in the words of the map.
 *
 * @returns null when nobody eats, drinks or sleeps there, or when nobody could find it: it has no name, or no position.
 */
export function toOtherPlace(row: OvertureRow): OtherPlace | null {
  const { addresses, basic_category: broad, bbox, brand, confidence, id, names, operating_status, taxonomy } = row;
  const narrow = taxonomy?.primary ?? '';
  const kind = [narrow, broad ?? ''].map(name => OVERTURE_KINDS.find(({ is }) => is.test(name))).find(Boolean);
  const name = names?.primary?.trim() ?? '';

  if (kind?.tags === undefined || name === '' || id === undefined || !bbox) {
    return null;
  }

  const said = {
    cuisine: CUISINE_IN_KIND.exec(narrow)?.[1],
    'addr:street': addresses?.[0]?.freeform,
    website: row.websites?.[0],
    brand: brand?.names?.primary ?? brand?.wikidata,
  };

  return {
    id: `${OVERTURE.letter}${id}`,
    position: { latitude: halfway(bbox.ymin, bbox.ymax), longitude: halfway(bbox.xmin, bbox.xmax) },
    tags: { name, ...Object.fromEntries(Object.entries(said).filter(([, value]) => Boolean(value))), ...kind.tags },
    confidence: confidence ?? 0,
    isClosed: operating_status === OVERTURE.closed,
  };
}

/** A point is written as a box as small as the numbers can make it. More decimals than these are less than a step. */
function halfway(one: number, other: number): number {
  return Number(((one + other) / 2).toFixed(POSITION_DECIMALS));
}
