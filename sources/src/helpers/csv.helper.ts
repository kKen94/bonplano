import { TABLE_VALUE } from '../constants/reading.ts';

/**
 * Reads a table with commas between its values.
 *
 * @see https://www.rfc-editor.org/rfc/rfc4180
 *
 * @param text the table. Its first line has the names of the columns.
 * @returns one object for each line, by the names of the columns.
 */
export function* readCsv(text: string): Generator<Readonly<Record<string, string>>> {
  let names: readonly string[] | null = null;

  for (const values of readRows(text, TABLE_VALUE.beforeComma)) {
    if (names === null) {
      names = values;
    } else if (values.length === names.length) {
      yield toRow(names, values);
    }
  }
}

/**
 * Reads the rows of a table. A value between quotes can hold new lines, whatever separates the values and, twice, quotes.
 *
 * @param value what a value is, and what comes after it.
 */
export function* readRows(text: string, value: RegExp): Generator<readonly string[]> {
  let values: string[] = [];

  for (const [, quoted, plain = '', next = ''] of text.matchAll(value)) {
    values.push(quoted?.replaceAll('""', '"') ?? plain);

    if (next === '' || next.endsWith('\n')) {
      yield values;
      values = [];
    }
  }
}

function toRow(names: readonly string[], values: readonly string[]): Readonly<Record<string, string>> {
  return Object.fromEntries(
    names.map((name, index) => {
      const { [index]: value = '' } = values;

      return [name, value];
    }),
  );
}
