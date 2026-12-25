import { renderHook } from '@testing-library/react-native';
import { getLocales, useLocales } from 'expo-localization';
import { useAppLanguage } from '@/hooks/use-app-language';
import { useAppLanguage as useSiteLanguage } from '@/hooks/use-app-language.web';
import i18next from '@/i18n';

/** The phone's languages change to one alone. */
function turnThePhoneTo(languageTag: string): void {
  const [locale] = getLocales();
  jest.mocked(useLocales).mockReturnValue([{ ...locale, languageTag }]);
}

describe('useAppLanguage', () => {
  afterEach(async () => {
    turnThePhoneTo('en-GB');
    await i18next.changeLanguage('en');
  });

  it('Given the app open in English, When the phone turns to Italian, Then the app does too', async () => {
    const { rerender } = await renderHook(useAppLanguage);
    expect(i18next.language).toBe('en');

    turnThePhoneTo('it-IT');
    await rerender(undefined);

    expect(i18next.language).toBe('it');
  });

  it('Given the site in English, When the browser is in Italian, Then the page stays as it was written', async () => {
    turnThePhoneTo('it-IT');

    await renderHook(useSiteLanguage);

    expect(i18next.language).toBe('en');
  });
});
