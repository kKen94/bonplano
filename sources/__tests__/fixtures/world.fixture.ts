/** What the map answers when it is asked for a table: its rows, and one that says how many they are. */
export function worldTable(...rows: readonly (readonly string[])[]): Buffer {
  return Buffer.from([...rows, ['count', '0', '', rows.length.toString()]].map(row => `${row.join('\t')}\n`).join(''));
}

export function borderRow(id: string, code: string): readonly string[] {
  return ['area', id, code, ''];
}

export function townRow(id: string, name: string, population = ''): readonly string[] {
  return ['node', id, '1', '1', 'town', population, name, '', '', ''];
}
