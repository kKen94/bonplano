import { SITEMAP } from '../constants/guides.ts';
import type { Sitemap } from '../models/sitemap.model.ts';
import { readEntities } from './entities.helper.ts';

/**
 * Reads a map of a site, which lists its pages for programs.
 *
 * @see https://www.sitemaps.org/protocol.html
 */
export function readSitemap(xml: string): Sitemap {
  const entries = Array.from(xml.matchAll(SITEMAP.entry), ([, entry = '']) => ({
    url: readEntities(SITEMAP.address.exec(entry)?.[1] ?? '').trim(),
    date: SITEMAP.date.exec(entry)?.[1] ?? '',
  }));

  return {
    lists: SITEMAP.ofMaps.test(xml) ? 'maps' : 'pages',
    entries: entries.filter(({ url }) => URL.canParse(url)),
  };
}

/** Where a site says that its maps are, in its robots.txt. When it does not say it, they have a usual address. */
export function sitemapsOf(home: string, robots: string): readonly string[] {
  const said = Array.from(robots.matchAll(SITEMAP.inRobots), ([, url = '']) => url).filter(url => URL.canParse(url));

  return said.length > 0 ? said : SITEMAP.usual.map(path => home + path);
}
