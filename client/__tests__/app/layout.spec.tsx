import { useFonts } from 'expo-font';
import { getLocales, useLocales } from 'expo-localization';
import { renderRouter, screen } from 'expo-router/testing-library';
import { hideAsync } from 'expo-splash-screen';

jest.mock('expo-font', () => ({ ...jest.requireActual<object>('expo-font'), useFonts: jest.fn() }));
jest.mock('expo-splash-screen', () => ({
  ...jest.requireActual<object>('expo-splash-screen'),
  hideAsync: jest.fn(() => Promise.resolve()),
}));

const title = 'How much do you want to spend?';

/** The phone's languages change to one alone. */
function turnThePhoneTo(languageTag: string): void {
  const [locale] = getLocales();
  jest.mocked(useLocales).mockReturnValue([{ ...locale, languageTag }] as ReturnType<typeof useLocales>);
}

describe('what every page has around it', () => {
  afterEach(() => {
    // The next app that opens follows the phone again.
    turnThePhoneTo('en-GB');
  });

  it('Given an app that opens, When its fonts are not there yet, Then the splash screen stays', async () => {
    jest.mocked(useFonts).mockReturnValue([false, null]);

    await renderRouter('src/app');

    expect(screen.queryByText(title)).toBeNull();
    expect(hideAsync).not.toHaveBeenCalled();
  });

  it.each([
    ['arrive', true, null],
    ['cannot be read', false, new Error('No such font.')],
  ])(
    'Given an app that opens, When its fonts %s, Then the page takes the place of the splash screen',
    async (...given) => {
      const [, loaded, error] = given;
      jest.mocked(useFonts).mockReturnValue([loaded, error]);

      await renderRouter('src/app');

      expect(await screen.findByText(title)).toBeOnTheScreen();
      expect(hideAsync).toHaveBeenCalled();
    },
  );

  it('Given a phone in Italian, When a page is drawn, Then it is in Italian', async () => {
    turnThePhoneTo('it-IT');
    jest.mocked(useFonts).mockReturnValue([true, null]);

    await renderRouter('src/app');

    expect(await screen.findByText('Quanto vuoi spendere?')).toBeOnTheScreen();
  });
});
