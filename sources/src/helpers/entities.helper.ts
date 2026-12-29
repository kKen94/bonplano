import { ENTITIES, ENTITY_ACCENTS } from '../constants/reading.ts';

/** Turns what a page writes with a name or a number, such as "&egrave;" and "&#8217;", into what people read. */
export function readEntities(text: string): string {
  return text.replaceAll(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
    return (name.startsWith('#') ? readNumber(name.slice(1)) : readName(name)) ?? entity;
  });
}

function readNumber(number: string): string | null {
  const code = /^x/i.test(number) ? parseInt(number.slice(1), 16) : Number(number);

  // A page can write any number, and not all of them are letters.
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : null;
}

function readName(name: string): string | undefined {
  const [, letter = '', accent = ''] = /^([a-z])([a-z]+)$/i.exec(name) ?? [];
  const mark = ENTITY_ACCENTS[accent];

  return ENTITIES[name.toLowerCase()] ?? (mark === undefined ? undefined : (letter + mark).normalize('NFC'));
}
