import { isDay } from 'core';
import { ARTICLE } from '../constants/guides.ts';
import type { Article } from '../models/article.model.ts';
import { readEntities } from './entities.helper.ts';
import { publisherOf } from './publisher.helper.ts';

/** Reads the page of a guide: what it says, who wrote it and when. */
export function readArticle(url: string, html: string): Article {
  return {
    url,
    title: toLine(ARTICLE.title.exec(html)?.[1] ?? ''),
    date: ARTICLE.dates.flatMap(date => date.exec(html)?.[1] ?? []).find(isDay) ?? null,
    author: readAuthor(url, html),
    text: toText(html),
  };
}

/** "The editors" is nobody: the same words are on many sites, and as a person they would make one voice of all. */
function readAuthor(url: string, html: string): string | null {
  const [written = ''] = ARTICLE.authors.flatMap(author => author.exec(html)?.[1] ?? []);
  const name = toLine(written);
  const site = publisherOf(url).replace(/\..*/, '');
  const isTheSite = name
    .toLowerCase()
    .replaceAll(/[^\p{Letter}\p{Number}]/gu, '')
    .includes(site);

  return name === '' || isTheSite || ARTICLE.nobody.test(name) ? null : name;
}

function toText(html: string): string {
  const page = html.replaceAll(ARTICLE.around, ' ');
  const longest = Array.from(page.matchAll(ARTICLE.inside), ([block]) => block)
    .map(toLines)
    .reduce((longer, text) => (text.length > longer.length ? text : longer), '');

  // Some sites call "article" each of the pages that they suggest, and not the one that people are reading.
  return (longest.length >= ARTICLE.shortest ? longest : toLines(page)).slice(0, ARTICLE.longest);
}

function toLines(html: string): string {
  return readEntities(html.replaceAll(ARTICLE.block, '\n').replaceAll(/<[^>]+>/g, ' '))
    .split('\n')
    .map(line => line.replaceAll(/\s+/g, ' ').trim())
    .filter(line => line !== '')
    .join('\n');
}

function toLine(html: string): string {
  return toLines(html).replaceAll('\n', ' ');
}
