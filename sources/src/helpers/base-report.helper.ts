import type { BaseCounts } from '../models/base-counts.model.ts';
import type { BaseSources } from '../models/base-sources.model.ts';
import type { CityMark } from '../models/report-card.model.ts';
import { gigabytes } from './progress.helper.ts';
import { showMarks } from './report-card.helper.ts';

/** Writes what the base has, and how it does in the cities it is judged by, for the page of the run. */
export function showBase(
  { map, overture }: { readonly [Source in keyof BaseSources]: Pick<BaseSources[Source], 'date'> },
  { bytes, confirmed, elsewhere, files, onMap, onlyElsewhere, places }: BaseCounts,
  marks: readonly CityMark[],
): string {
  const rows: readonly (readonly [string, string])[] = [
    [`On the map of ${map.date}`, thousands(onMap)],
    [`In the list of Overture of ${overture.date}`, thousands(elsewhere)],
    ['In the base, without the chains and what closed', thousands(places)],
    ['— that both of them have', thousands(confirmed)],
    ['— that only Overture has', thousands(onlyElsewhere)],
    ['Files', thousands(files)],
    ['Gigabytes', gigabytes(bytes)],
  ];
  const table = rows.map(([what, number]) => `| ${what} | ${number} |\n`).join('');

  return `# The places of the world\n\n| | |\n| --- | ---: |\n${table}\n${showMarks(marks)}`;
}

function thousands(number: number): string {
  return number.toLocaleString('en');
}
