import { getLocales } from 'expo-localization';
import { appLanguage } from '@/i18n/app-language';
import { appLanguage as siteLanguage } from '@/i18n/app-language.web';

describe('the language of the app', () => {
  afterEach(() => {
    Reflect.deleteProperty(process.env, 'EXPO_PUBLIC_LANGUAGE');
  });

  it('Given a phone in a language the app does not speak and then Italian, When the app opens, Then it speaks Italian', () => {
    const [locale] = getLocales();
    jest.mocked(getLocales).mockReturnValueOnce([
      { ...locale, languageTag: 'xx-XX' },
      { ...locale, languageTag: 'it-IT' },
    ] as ReturnType<typeof getLocales>);

    expect(appLanguage()).toBe('it');
  });

  it('Given the site being built in Italian, When a page is written, Then it is in Italian', () => {
    Object.assign(process.env, { EXPO_PUBLIC_LANGUAGE: 'it' });

    expect(siteLanguage()).toBe('it');
  });
});
