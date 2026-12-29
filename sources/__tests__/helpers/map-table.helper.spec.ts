import { describe, expect, it } from 'vitest';
import { isWholeTable, readTable } from '../../src/helpers/map-table.helper.ts';
import { townRow, worldTable } from '../fixtures/world.fixture.ts';

describe('readTable', () => {
  it('Given a table, When it is read, Then the quotes that the map puts around some values are gone', () => {
    const table = Buffer.from('node\t1\t"Offa, Nigeria"\nnode\t2\t"The ""old""\ntown"\nnode\t3\t\ncount\t\t3\n');

    expect(readTable(table)).toEqual([
      ['node', '1', 'Offa, Nigeria'],
      ['node', '2', 'The "old"\ntown'],
      ['node', '3', ''],
      ['count', '', '3'],
    ]);
  });
});

describe('isWholeTable', () => {
  const whole = worldTable(townRow('1', 'Tomar'), townRow('2', 'Horta'));

  it.each([
    ['a whole table', whole, true],
    ['a country without cities', worldTable(), true],
    ['a name that goes on a new line', worldTable(townRow('1', '"The old\ntown"')), true],
    ['a table that stopped before the end', Buffer.from(whole.toString('utf8').split('count')[0] ?? ''), false],
    ['a table without a town', Buffer.from(whole.toString('utf8').replace(/^node.*\n/, '')), false],
    // As when it runs out of time.
    ['nothing', Buffer.from(''), false],
    ['a page', Buffer.from('<html>We are busy.</html>'), false],
  ])('Given %s, When it is checked, Then the answer is right', (_, answer, expected) => {
    expect(isWholeTable(answer)).toBe(expected);
  });
});
