import { describe, expect, it } from 'vitest';
import { readCsv } from '../../src/helpers/csv.helper.ts';

describe('readCsv', () => {
  it.each([
    ['plain values', 'id,name\n1,Room\n2,Flat\n', ['Room', 'Flat']],
    ['the new lines of Windows', 'id,name\r\n1,Room\r\n', ['Room']],
    ['no new line at the end', 'id,name\n1,Room', ['Room']],
    ['a comma between quotes', 'id,name\n1,"Room, with a view"\n', ['Room, with a view']],
    ['a new line between quotes', 'id,name\n1,"Room\nwith a view"\n2,Flat\n', ['Room\nwith a view', 'Flat']],
    ['quotes between quotes', 'id,name\n1,"The ""blue"" room"\n', ['The "blue" room']],
    ['an empty value', 'id,name\n1,\n', ['']],
    ['a line that misses a value', 'id,name\n1\n2,Flat\n', ['Flat']],
    ['nothing under the names', 'id,name\n', []],
  ])('Given a table with %s, When it is read, Then every line has its values', (_, text, expected) => {
    expect(Array.from(readCsv(text), ({ name }) => name)).toEqual(expected);
  });
});
