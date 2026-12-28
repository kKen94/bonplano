/**
 * Reads a table with commas between its values. A value between quotes can hold commas, new lines and, twice, quotes.
 *
 * @see https://www.rfc-editor.org/rfc/rfc4180
 *
 * @param text the table. Its first line has the names of the columns.
 * @returns one object for each line, by the names of the columns.
 */
export function* readCsv(text: string): Generator<Readonly<Record<string, string>>> {
  let names: readonly string[] | null = null;
  let values: string[] = [];

  for (const [, quoted, plain = '', end] of text.matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    values.push(quoted?.replaceAll('""', '"') ?? plain);

    if (end === ',') {
      continue;
    }

    if (names === null) {
      names = values;
    } else if (values.length === names.length) {
      yield toRow(names, values);
    }

    values = [];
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
