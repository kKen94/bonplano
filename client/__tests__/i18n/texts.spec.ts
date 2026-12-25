import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_LANGUAGE } from '@/constants/languages';
import { allLanguages } from '@/helpers/language.helper';

const FOLDER = join(__dirname, '../../src/i18n');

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
  collect(JSON.parse(readFileSync(join(FOLDER, `${language}.json`), 'utf8')), '');

  return lines;
}

/** The keys whose text is the same in another language too, on purpose. None, so far. */
const SAME_ON_PURPOSE: readonly string[] = [];

/** What a text leaves to be filled in, for example "{{city}}". */
const blanks = (text = ''): string[] => (text.match(/{{.*?}}/g) ?? []).sort();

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
      expect([...texts].filter(([key, text]) => blanks(text).join() !== blanks(base.get(key)).join())).toEqual([]);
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
