import { describe, expect, it } from 'vitest';
import { readEntities } from '../../src/helpers/entities.helper.ts';

describe('readEntities', () => {
  it.each([
    ['a sign', 'Pane &amp; vino', 'Pane & vino'],
    ['a letter with an accent', 'Caff&egrave;, Citt&Agrave;', 'Caffè, CittÀ'],
    ['a number', 'l&#8217;Orsa', 'l’Orsa'],
    ['a number in base sixteen', 'l&#x2019;Orsa', 'l’Orsa'],
    ['a letter of its own', 'Stra&szlig;e', 'Straße'],
  ])('Given %s, When it is read, Then it is what people see', (_, text, expected) => {
    expect(readEntities(text)).toBe(expected);
  });

  it.each(['&nothing;', '&#0;', '&#x110000;', '&bzz;', 'Q&A; '])(
    'Given %s, which is nothing, When it is read, Then it stays as it is',
    text => {
      expect(readEntities(text)).toBe(text);
    },
  );
});
