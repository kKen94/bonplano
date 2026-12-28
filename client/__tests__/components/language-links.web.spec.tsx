import { useLocalSearchParams } from 'expo-router';
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { LanguageLinks } from '@/components/language-links';
import { BASE_LANGUAGE, LANGUAGE_NAMES } from '@/constants/languages';
import { allLanguages, pageAddress } from '@/helpers/language.helper';

jest.mock('expo-router', () => ({ usePathname: () => '/city/bologna', useLocalSearchParams: jest.fn(() => ({})) }));

describe('LanguageLinks in a browser', () => {
  let root: Root;

  /** The link to the pages in Italian. */
  const italian = (links: HTMLAnchorElement[]): HTMLAnchorElement | undefined =>
    links.find(({ lang }) => lang === 'it');

  /** Draws the links, in a page that goes nowhere when one is clicked. */
  function draw(): HTMLAnchorElement[] {
    const place = document.body.appendChild(document.createElement('div'));
    place.addEventListener('click', event => {
      event.preventDefault();
    });
    root = createRoot(place);
    act(() => {
      root.render(<LanguageLinks />);
    });

    return [...place.querySelectorAll('a')];
  }

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    window.localStorage.clear();
    // The next page has no question.
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });

  it('Given a page in English, When it is drawn, Then it leads to the same page in every other language', () => {
    const links = draw().map(link => [link.getAttribute('href'), link.lang, link.textContent]);

    expect(links).toContainEqual(['/it/city/bologna', 'it', 'Italiano']);
    expect(links).toEqual(
      allLanguages()
        .filter(language => language !== BASE_LANGUAGE)
        .map(language => [pageAddress(language, '/city/bologna'), language, LANGUAGE_NAMES[language]]),
    );
  });

  it('Given a question in the address, When the other language is picked, Then it is asked there too', () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ budget: '300', city: 'bologna', from: 'a-friend' });

    expect(italian(draw())?.getAttribute('href')).toBe('/it/city/bologna?city=bologna&budget=300');
  });

  it('Given that page, When the other language is picked, Then the browser remembers it', () => {
    italian(draw())?.click();

    expect(window.localStorage.getItem('language')).toBe('it');
  });

  it('Given a browser that keeps nothing, When the other language is picked, Then nothing breaks', () => {
    const problems: string[] = [];
    window.addEventListener('error', ({ message }) => problems.push(message));
    const refused = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('No storage here.');
    });
    italian(draw())?.click();

    expect(refused).toHaveBeenCalled();
    expect(problems).toEqual([]);
  });
});
