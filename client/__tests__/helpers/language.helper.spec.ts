import { LANGUAGE_NAMES } from '@/constants/languages';
import { allLanguages, pageAddress, pickLanguage, readSiteLanguage } from '@/helpers/language.helper';

// "xx" is no language: whichever is added to the app, these tests keep their meaning.

describe('pickLanguage', () => {
  it.each([
    [['it-IT', 'en-GB'], 'it'],
    [['IT'], 'it'],
    [['xx-XX', 'it'], 'it'],
    [['en-US', 'it-IT'], 'en'],
    [['xx-XX', 'xx-Hant-XX'], 'en'],
    // A name that every object has is not a language.
    [['constructor'], 'en'],
    [[], 'en'],
  ])('Given a person who reads %j, When the app chooses, Then it speaks "%s"', (wanted, expected) => {
    expect(pickLanguage(wanted)).toBe(expected);
  });
});

describe('readSiteLanguage', () => {
  it.each([
    [undefined, 'en'],
    ['', 'en'],
    ['en', 'en'],
    ['it', 'it'],
  ])('Given a build that says %j, When it starts, Then the site is in "%s"', (value, expected) => {
    expect(readSiteLanguage(value)).toBe(expected);
  });

  it('Given a build in a language without texts, When it starts, Then it stops and says which ones there are', () => {
    expect(() => readSiteLanguage('xx')).toThrow(
      `The app has no texts in "xx": it speaks ${allLanguages().join(', ')}.`,
    );
  });
});

describe('the pages of each language', () => {
  it('Given every language, When they are listed, Then the base one is first, and each is there once', () => {
    expect(allLanguages()[0]).toBe('en');
    expect(allLanguages().sort()).toEqual(Object.keys(LANGUAGE_NAMES).sort());
  });

  it.each([
    ['en', '/', '/'],
    ['it', '/', '/it/'],
    ['it', '/city/bologna', '/it/city/bologna'],
  ] as const)(
    'Given the language "%s" and the page "%s", When it is looked for, Then it is at "%s"',
    (language, path, at) => {
      expect(pageAddress(language, path)).toBe(at);
    },
  );
});
