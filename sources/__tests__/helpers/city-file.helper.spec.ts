import { describe, expect, it } from 'vitest';
import { toCityFile } from '../../src/helpers/city-file.helper.ts';
import { TODAY } from '../fixtures/city.fixture.ts';

describe('toCityFile', () => {
  const attribution = { by: 'Somebody', url: 'https://data.example', licence: 'CC-BY-4.0', date: TODAY };

  it('Given things in any order, When a file is written, Then each has a line of its own, always the same one', () => {
    const lists = { beds: [{ id: 'b', price: 90 }, { id: 'c' }, { id: 'a' }], none: [] };

    expect(toCityFile({ attribution, lists })).toBe(
      [
        '{',
        '"attribution": {"by":"Somebody","url":"https://data.example","licence":"CC-BY-4.0","date":"2026-12-27"},',
        '"beds": [',
        '{"id":"a"},',
        '{"id":"b","price":90},',
        '{"id":"c"}',
        '],',
        '"none": [',
        '',
        ']',
        '}',
        '',
      ].join('\n'),
    );
  });

  it('Given a file, When a program reads it, Then it finds what was written', () => {
    const beds = [{ id: 'a', name: 'The "blue"\nroom' }];

    expect(JSON.parse(toCityFile({ attribution, facts: { tax: 7 }, lists: { beds } }))).toEqual({
      attribution,
      tax: 7,
      beds,
    });
  });
});
