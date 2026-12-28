import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_LANGUAGE } from '@/constants/languages';
import { allLanguages } from '@/helpers/language.helper';

const FOLDER = join(__dirname, '../../src/i18n');

/** What the file of a language holds, in the order it is written. */
const read = (language: string): unknown => JSON.parse(readFileSync(join(FOLDER, `${language}.json`), 'utf8'));

/** The keys of a file, group by group: the outer ones, then those inside each. */
function groupsOf(value: unknown): string[][] {
  if (typeof value !== 'object' || value === null) {
    return [];
  }

  return [Object.keys(value), ...Object.values(value).flatMap(inside => groupsOf(inside))];
}

/** The texts of a language, one line per key: "home.title" and its words. */
function textsOf(language: string): Map<string, string> {
  const lines = new Map<string, string>();
  const collect = (value: unknown, path: string): void => {
    if (typeof value === 'object' && value !== null) {
      Object.entries(value).forEach(([key, inside]) => {
        collect(inside, path === '' ? key : `${path}.${key}`);
      });
      return;
    }

    lines.set(path, String(value));
  };
  collect(read(language), '');

  return lines;
}

/** The keys whose text is the same in another language too, on purpose: words that everybody uses as they are. */
const SAME_ON_PURPOSE: readonly string[] = [
  'bed.guesthouse',
  'bed.hotel',
  'cuisine.pizza',
  'cuisine.ramen',
  'cuisine.sushi',
  'dinner.pizza',
  'dinner.street-food',
  'event.cinema',
  'kind.aperitivo',
  'kind.bar',
  'kind.cinema',
  'kind.electronic',
  'kind.jazz',
  'kind.musical',
  'kind.street-food',
  'purpose.pizza',
  'purpose.street-food',
  // These have no words: only what is left to be filled in.
  'stay.where',
  'stop.source',
];

/** What a text leaves to be filled in, for example "{{city}}". When it is about one thing, a word can say how many. */
const blanks = (key: string, text = ''): string =>
  (text.match(/{{.*?}}/g) ?? [])
    .filter(blank => !(key.endsWith('_one') && blank === '{{count}}'))
    .sort()
    .join();

describe('the texts', () => {
  it('Given the languages of the app, When their files are listed, Then each has one, and there are no others', () => {
    const files = readdirSync(FOLDER).filter(name => name.endsWith('.json'));

    expect(files.sort()).toEqual(
      allLanguages()
        .map(language => `${language}.json`)
        .sort(),
    );
  });

  it.each(allLanguages())(
    'Given the texts in "%s", When they are compared with the base ones, Then none is missing',
    language => {
      const base = textsOf(BASE_LANGUAGE);
      const texts = textsOf(language);

      expect([...texts.keys()].sort()).toEqual([...base.keys()].sort());
      expect([...texts].filter(([, text]) => text.trim() === '')).toEqual([]);
      expect([...texts].filter(([key, text]) => blanks(key, text) !== blanks(key, base.get(key)))).toEqual([]);
    },
  );

  it.each(allLanguages())(
    'Given the texts in "%s", When their keys are read, Then each group is in alphabetical order',
    language => {
      const groups = groupsOf(read(language)).map(keys => keys.map(key => key.toLowerCase()));

      expect(groups).toEqual(groups.map(keys => [...keys].sort()));
    },
  );

  it.each(allLanguages().filter(language => language !== BASE_LANGUAGE))(
    'Given the texts in "%s", When they are compared with the base ones, Then none was left untranslated',
    language => {
      const base = textsOf(BASE_LANGUAGE);
      const untranslated = [...textsOf(language)].filter(
        ([key, text]) => text === base.get(key) && !SAME_ON_PURPOSE.includes(key),
      );

      expect(untranslated).toEqual([]);
    },
  );
});
