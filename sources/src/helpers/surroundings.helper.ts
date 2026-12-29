import { SURROUNDINGS } from '../constants/facts.ts';
import { CITY_NEEDS, MAP_SERVER } from '../constants/map.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { Reader } from '../models/reader.model.ts';
import type { Area, Surroundings } from '../models/surroundings.model.ts';
import { isWholeTable, readTable } from './map-table.helper.ts';

/**
 * Asks OpenStreetMap for what it knows of a city and of what is around it.
 *
 * @param id the city, as "n667350399".
 * @param reachKm how far to look for its restaurants.
 */
export async function askSurroundings(
  { readData }: Pick<Reader, 'readData'>,
  id: string,
  reachKm: number,
): Promise<Surroundings> {
  const answer = await readData(MAP_SERVER, {
    days: DAYS_KEPT.pages,
    question: surroundingsQuery(id, reachKm),
    isWhole: isWholeTable,
  });
  const rows = readTable(answer).slice(0, -1);
  const [, , latitude, longitude] = rows.find(([type, number = '']) => type === 'node' && `n${number}` === id) ?? [];

  if (latitude === undefined) {
    throw new Error(`${id} is not on the map any more.`);
  }

  return {
    position: { latitude: Number(latitude), longitude: Number(longitude) },
    areas: rows
      .filter(([type]) => type === 'area')
      .map(readArea)
      .sort((one, other) => depthOf(other) - depthOf(one)),
    hours: rows.flatMap(row => row.slice(10, 11)).filter(hours => hours !== ''),
  };
}

/** One question for everything: the server is often busy, and lets in one at a time. */
export function surroundingsQuery(id: string, reachKm: number): string {
  return (
    '[out:csv(::type,::id,::lat,::lon,"ISO3166-2",admin_level,name,"name:en",timezone,default_language,' +
    `opening_hours,::count;false)]${CITY_NEEDS};` +
    `node(${id.slice(1)})->.city;.city is_in->.around;` +
    `(node.city;area.around[admin_level~"${SURROUNDINGS.levels}"];area.around[timezone];` +
    `nwr(around.city:${reachKm * 1000})[amenity=restaurant][opening_hours];);out;out count;`
  );
}

/** What is not a part of the state comes before all of its parts: it is there to say something of its own. */
function depthOf({ level }: Area): number {
  return level ?? Number.MAX_SAFE_INTEGER;
}

function readArea(row: readonly string[]): Area {
  const [, , , , code = '', level = '', name = '', inEnglish = '', timeZone = '', language = ''] = row;

  return {
    code: code || null,
    level: Number(level) || null,
    names: [name, inEnglish].filter(one => one !== ''),
    timeZone: timeZone || null,
    language: language || null,
  };
}
