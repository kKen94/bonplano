import { ARTICLE, GUIDE_LIMITS } from '../constants/guides.ts';
import { DAYS_KEPT } from '../constants/reading.ts';
import type { Article } from '../models/article.model.ts';
import type { Guide } from '../models/guide.model.ts';
import type { ReadGuide } from '../models/read-guide.model.ts';
import type { Reader } from '../models/reader.model.ts';
import type { SoughtCity } from '../models/sought-city.model.ts';
import { readArticle } from './article.helper.ts';
import { findPages } from './find-pages.helper.ts';
import { isInCity } from './names-city.helper.ts';
import { publisherOf } from './publisher.helper.ts';

/**
 * Reads what a guide writes about a city. What cannot be read is told, and does not stop the rest.
 *
 * @param readPage reads one page, or gives null when there is nothing for a program. What it throws is a problem.
 */
export async function readGuide(
  readPage: Reader['readPage'],
  guide: Pick<Guide, 'city' | 'home'>,
  city: SoughtCity,
): Promise<ReadGuide> {
  const end = Date.now() + GUIDE_LIMITS.longest * 60_000;
  const readInTime: Reader['readPage'] = (url, how) => {
    return Date.now() < end ? readPage(url, how) : Promise.resolve(null);
  };
  const found = await findPages(readInTime, guide, city);
  const page = { days: DAYS_KEPT.pages, publisher: publisherOf(guide.home) };
  const articles: Article[] = [];
  const problems: string[] = [];

  for (const url of [...found.urls, ...found.maybe]) {
    // After some pages that do not answer it is the whole site, which may not want programs.
    if (problems.length >= GUIDE_LIMITS.broken) {
      break;
    }

    const html = await readInTime(url, page).catch((error: unknown) => {
      problems.push(String(error));

      return null;
    });

    if (html === null || ARTICLE.isReserved.test(html)) {
      continue;
    }

    const article = readArticle(url, html);

    if (found.urls.includes(url) || isInCity(`${article.title} ${article.text}`, city.names)) {
      articles.push(article);
    }
  }

  return { articles, problems: [...found.problems, ...problems] };
}
