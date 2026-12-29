import { daysBetween } from 'core';
import { CITY_NEEDS, GEM_TAGS, MAP_ELEMENTS, MAP_SERVER } from '../constants/map.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { CityFacts } from '../models/city-facts.model.ts';
import type { NotedPlace } from '../models/evidence.model.ts';
import type { MapAnswer } from '../models/map-answer.model.ts';
import type { MapReading } from '../models/map-reading.model.ts';
import type { Reader } from '../models/reader.model.ts';
import { toJson } from './json.helper.ts';

/**
 * Asks OpenStreetMap for the places that were noted, and for all that has a name and could be a gem around the middle of
 * a city. It is one question, because its server is often busy, and when it does not answer the map of some days before
 * will do.
 *
 * @param places what was noted, also of the places whose address was written by hand: nobody asks for them.
 * @returns the places it has: one that was taken off the map is not there.
 */
export async function askMap(
  { readData }: Pick<Reader, 'readData'>,
  city: Pick<CityFacts, 'center' | 'reachKm'>,
  places: readonly NotedPlace[],
): Promise<MapReading> {
  const ids = places.filter(({ where }) => where === undefined).map(({ id }) => id);
  const answer = await readData(MAP_SERVER, {
    days: DAYS_KEPT.data,
    daysWhenBusy: DAYS_KEPT.mapWhenBusy,
    question: mapQuery(city, ids),
    isWhole: isWholeMap,
  });

  return readMap(JSON.parse(answer.toString('utf8')) as MapAnswer);
}

/**
 * Writes the question for OpenStreetMap.
 *
 * @see https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL
 *
 * @param ids the places to ask about wherever they are, such as "n1704157708" for a node.
 */
export function mapQuery({ center, reachKm }: Pick<CityFacts, 'center' | 'reachKm'>, ids: readonly string[]): string {
  const near = `nwr(around:${reachKm * 1000},${center.latitude},${center.longitude})[name]`;
  const gems = Object.entries(GEM_TAGS).map(([tag, values]) => `${near}[${tag}~"^(${values})$"];`);
  const noted = Object.entries(MAP_ELEMENTS).map(([letter, element]) => {
    const numbers = ids.filter(id => id.startsWith(letter)).map(id => id.slice(1));

    return numbers.length === 0 ? '' : `${element}(id:${numbers.join(',')});`;
  });

  return `[out:json]${CITY_NEEDS};(${gems.join('')}${noted.join('')});out meta center;`;
}

/** Tells whether the map has answered to the end: when it gives up halfway, it says so in an answer like the others. */
export function isWholeMap(answer: Buffer): boolean {
  const { elements, osm3s, remark } = (toJson(answer) ?? {}) as Partial<MapAnswer>;

  return elements !== undefined && osm3s !== undefined && remark === undefined;
}

/** Tells whoever looks at a run that the map is not the one of these days: its server has not answered since. */
export function checkMapDate(date: string, today: string): readonly string[] {
  return daysBetween(date, today) > 1 ? [`the map is the one of ${date}: its server has not answered since`] : [];
}

/** Reads what OpenStreetMap answers. */
export function readMap({ elements, osm3s }: MapAnswer): MapReading {
  const places = new Map(
    elements.map(({ center, id, lat, lon, tags = {}, timestamp, type }) => {
      const position = { latitude: center?.lat ?? lat ?? NaN, longitude: center?.lon ?? lon ?? NaN };
      const place = {
        position,
        tags,
        url: `https://www.openstreetmap.org/${type}/${id}`,
        date: timestamp.slice(0, 10),
      };

      return [`${type.charAt(0)}${id}`, place];
    }),
  );

  return { places, date: osm3s.timestamp_osm_base.slice(0, 10) };
}
