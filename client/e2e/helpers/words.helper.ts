import type { Page } from '@playwright/test';
import { EVERYTHING, siteFiles } from '../../__tests__/fixtures/city.fixture';
import { LANGUAGE_NAMES } from '../../src/constants/languages';
import { PRODUCT_NAME } from '../../src/constants/product';
import type { Language } from '../../src/models/language.model';
import { textsOf } from './page.helper';

/** What a phrase of the texts leaves blank, for what changes from one time to the next. */
const BLANK = /\{\{\w+\}\}/;

/** What is between several things in one line: "Local cooking + concert", or "Saturday, January 16". */
const SEPARATORS = [', ', ' + ', ': ', ' · ', '. '];

/** Every text that something has, whatever its key. */
function textsIn(something: unknown): string[] {
  if (typeof something === 'string') {
    return [something];
  }

  return typeof something === 'object' && something !== null ? Object.values(something).flatMap(textsIn) : [];
}

/** The names of the days and of the months, long and short, as the calendars of a language write them. */
function calendarWords(language: Language): string[] {
  const days = Array.from({ length: 7 }, (_, day) => Date.UTC(2027, 0, day + 1));
  const months = Array.from({ length: 12 }, (_, month) => Date.UTC(2027, month, 1));

  return (['long', 'short', 'narrow'] as const).flatMap(size => {
    const weekday = new Intl.DateTimeFormat(language, { weekday: size, timeZone: 'UTC' });
    const month = new Intl.DateTimeFormat(language, { month: size, timeZone: 'UTC' });

    return [...days.map(day => weekday.format(day)), ...months.map(day => month.format(day))];
  });
}

/**
 * Tells the words that come from the texts of a language, from what the city says and from its calendar. A word written
 * in the code is none of them.
 */
export function wordsKnownIn(language: Language): (text: string) => boolean {
  const phrases = textsIn(textsOf(language))
    .filter(phrase => /\p{L}/u.test(phrase.replaceAll(new RegExp(BLANK, 'g'), '')))
    .map(phrase => new RegExp(`^${phrase.split(BLANK).map(RegExp.escape).join('(.+)')}$`, 'iu'));
  const said = textsIn(siteFiles(EVERYTHING));
  const sites = said.filter(text => URL.canParse(text)).map(url => new URL(url).hostname.replace(/^www\./, ''));
  const names = new Set([...said, ...sites, PRODUCT_NAME, ...Object.values(LANGUAGE_NAMES)]);
  const dates = new Set(calendarWords(language).map(word => word.toLowerCase()));

  const isDate = (text: string): boolean =>
    text.split(' ').every(part => !/\p{L}/u.test(part) || dates.has(part.toLowerCase()));

  const isKnown = (text: string): boolean => {
    return (
      names.has(text) ||
      isDate(text) ||
      phrases.some(phrase => phrase.exec(text)?.slice(1).every(isKnown)) ||
      SEPARATORS.some(separator => {
        const parts = text.split(separator);

        return parts.length > 1 && parts.every(isKnown);
      })
    );
  };

  return isKnown;
}

/** What a page says: each piece of text in sight, and what only a screen reader reads. */
export async function wordsOn(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const seen = (element: Element | null): boolean => element?.checkVisibility({ visibilityProperty: true }) ?? false;
    const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const words: string[] = [];
    while (nodes.nextNode()) {
      const { parentElement, textContent } = nodes.currentNode;
      if (seen(parentElement) && !parentElement?.closest('script, style, noscript')) {
        words.push(textContent ?? '');
      }
    }
    const labels = [...document.querySelectorAll('[aria-label]')].filter(seen);

    return [...words, ...labels.map(element => element.getAttribute('aria-label') ?? '')]
      .map(text => text.trim())
      .filter(text => text !== '');
  });
}
