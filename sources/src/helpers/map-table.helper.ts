import { TABLE_VALUE } from '../constants/reading.ts';
import { readRows } from './csv.helper.ts';

/** Reads what the map answers when it is asked for a table: tabs between its values, and no names above them. */
export function readTable(answer: Buffer): readonly (readonly string[])[] {
  return [...readRows(answer.toString('utf8'), TABLE_VALUE.beforeTab)].filter(values => values.length > 1);
}

/** Tells whether a table is whole: the last row says how many there are before it, and it is the first to go missing. */
export function isWholeTable(answer: Buffer): boolean {
  const rows = readTable(answer);
  const last = rows.at(-1);

  return last?.[0] === 'count' && Number(last.at(-1)) === rows.length - 1;
}
