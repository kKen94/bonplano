import type { Area } from '../../src/models/surroundings.model.ts';
import { worldTable } from './world.fixture.ts';

/** What the map answers about a city, `n1`, in the middle of some areas and restaurants. */
export function surroundingsTable(...rows: readonly (readonly string[])[]): Buffer {
  return worldTable(['node', '1', '45', '9', '', '', 'A city', '', '', '', '', ''], ...rows);
}

/** An area that the city is in: its level, its code, its names, its time zone and its language. */
export function areaRow(
  level: string,
  [code = '', name = '', inEnglish = '', zone = '', language = '']: string[],
): string[] {
  return ['area', '3600000001', '', '', code, level, name, inEnglish, zone, language, '', ''];
}

export function restaurantRow(hours: string, id = '7'): string[] {
  return ['way', id, '', '', '', '', 'A trattoria', '', '', '', hours, ''];
}

export function area(changes: Partial<Area> = {}): Area {
  return { code: null, level: 2, names: [], timeZone: null, language: null, ...changes };
}
